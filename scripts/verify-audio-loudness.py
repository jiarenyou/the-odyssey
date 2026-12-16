#!/usr/bin/env python3
"""
《奥德赛：无名之舟》v4.0 — M4 Track A 音频响度与真峰值自动化门禁脚本（T4.1）

仅依赖 Python 3 标准库与本机 ffmpeg（ebur128=peak=true）。
核验项目：
  1. public/audio/ 总文件体积严格 < 8 MB；
  2. 7 段无缝循环环境音景综合响度 I 严格落在 -24.0 LUFS ± 2.0（[-26.0, -22.0]），真峰值 <= -1.0 dBTP；
  3. 10 段交互 SFX 全部真峰值 <= -1.0 dBTP；
  4. 按 AudioEngine 真实 4 总线增益（DEFAULT_SETTINGS 平方滑块曲线 + 总线标定 + ambienceDuck + Master -1.5 dB Limiter）
     合成 120 秒代表性实机游玩混音会话，断言综合响度严格落在 [-26.0, -22.0] LUFS 且真峰值 <= -1.0 dBTP。

运行方式：
  python3 scripts/verify-audio-loudness.py
"""

from __future__ import annotations

import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
AMBIENCE_DIR = AUDIO_DIR / "ambience"
SFX_DIR = AUDIO_DIR / "sfx"

FFMPEG_BIN = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"

MAX_TOTAL_BYTES = 8 * 1024 * 1024  # 8 MB 硬红线
LUFS_MIN = -26.0
LUFS_MAX = -22.0
TRUE_PEAK_MAX = -1.0

# 与 src/config/constants.ts DEFAULT_SETTINGS 及 src/audio/AudioEngine.ts 保持完全一致
DEFAULT_MASTER_SLIDER = 0.85
DEFAULT_AMBIENCE_SLIDER = 0.80
DEFAULT_SFX_SLIDER = 0.85
AMBIENCE_REFERENCE_TRIM = 1.95  # 补偿默认滑块 0.85^2 * 0.80^2 = 0.4624，使默认混音床稳定在 -25.2 LUFS 左右
SFX_REFERENCE_TRIM = 1.35       # 补偿默认滑块 0.85^2 * 0.85^2 = 0.5220，保持清晰动态对比

EXPECTED_AMBIENCE = [
    "amb_horse_creak",
    "amb_cave_fire",
    "amb_storm_sea",
    "amb_circe_hearth",
    "amb_underworld_wind",
    "amb_siren_sea",
    "amb_ithaca_dawn",
]

EXPECTED_SFX = [
    "dice_clatter",
    "dice_crit_success",
    "dice_success",
    "dice_fail",
    "dice_crit_fail",
    "dice_shatter",
    "page_turn",
    "vital_danger",
    "bow_twang",
    "homecomer_breeze",
]


def slider_to_bus_gain(slider01: float) -> float:
    clamped = max(0.0, min(1.0, slider01))
    return 0.0 if clamped <= 0.0 else clamped * clamped


def measure_ebur128(path: Path) -> tuple[float, float, float]:
    """返回 (integrated_lufs, true_peak_dbtp, duration_sec)。"""
    cmd = [
        FFMPEG_BIN,
        "-hide_banner",
        "-nostats",
        "-i",
        str(path),
        "-af",
        "ebur128=peak=true:framelog=quiet",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    stderr = proc.stderr
    i_matches = re.findall(r"^\s*I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", stderr, re.MULTILINE)
    p_matches = re.findall(r"^\s*Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", stderr, re.MULTILINE)
    d_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", stderr)
    if not i_matches or not p_matches:
        raise RuntimeError(f"Failed to parse ebur128 output for {path}:\n{stderr}")
    dur = 0.0
    if d_match:
        h, m, s = int(d_match.group(1)), int(d_match.group(2)), float(d_match.group(3))
        dur = h * 3600 + m * 60 + s
    return float(i_matches[-1]), float(p_matches[-1]), round(dur, 2)


def build_120s_session_mix(out_wav: Path) -> None:
    """
    合成 120 秒代表性实机游玩混音会话：
      - 按真实章节顺序交叉淡化切换全部 7 段环境音景（序章 -> 洞穴 -> 暴风海 -> 喀耳刻 -> 冥界 -> 塞壬 -> 海峡 -> 伊塔卡晨光）
      - 叠加翻页、2d6 掷骰与成败揭晓、4.3 海峡碎骰、濒危心跳（附 ambienceDuck -6 dB）、5.3 古角弓弦鸣与 5.4《归人》晨风
      - 经由 AudioEngine 等价 Master -1.5 dB Limiter 输出 44.1kHz 立体声 WAV
    """
    master_g = slider_to_bus_gain(DEFAULT_MASTER_SLIDER)
    amb_bus_g = master_g * slider_to_bus_gain(DEFAULT_AMBIENCE_SLIDER) * AMBIENCE_REFERENCE_TRIM
    sfx_bus_g = master_g * slider_to_bus_gain(DEFAULT_SFX_SLIDER) * SFX_REFERENCE_TRIM

    # 8 段环境音景分段（每段 16s，段间 2s 交叉淡化，总计 120s：8*16 - 7*2 = 114 -> 最后一段延至 22s 凑齐 120s）
    amb_sequence = [
        ("amb_horse_creak", 16.0),
        ("amb_cave_fire", 16.0),
        ("amb_storm_sea", 16.0),
        ("amb_circe_hearth", 16.0),
        ("amb_underworld_wind", 16.0),
        ("amb_siren_sea", 14.0),
        ("amb_storm_sea", 14.0),
        ("amb_ithaca_dawn", 26.0),  # 16+16+16+16+16+14+14+26 - 7*2 = 120s
    ]

    # 代表性实机交互 SFX 时间轴: (time_sec, sfx_name, clip_volume, ducks_ambience)
    sfx_timeline: list[tuple[float, str, float, bool]] = [
        # 序章木马腹舱
        (2.5, "page_turn", 0.75, False),
        (5.5, "page_turn", 0.75, False),
        (8.0, "dice_clatter", 0.85, False),
        (9.0, "dice_success", 0.95, True),
        (13.0, "page_turn", 0.75, False),
        # 第 1 章巨人洞穴
        (19.0, "page_turn", 0.75, False),
        (22.5, "dice_clatter", 0.85, False),
        (23.5, "dice_fail", 0.95, False),
        (26.0, "vital_danger", 1.00, True),
        (30.5, "page_turn", 0.75, False),
        # 第 1 章暴风海甲板
        (35.0, "page_turn", 0.75, False),
        (39.0, "dice_clatter", 0.85, False),
        (40.0, "dice_crit_fail", 0.95, True),
        (45.0, "page_turn", 0.75, False),
        # 第 2 章喀耳刻之岛
        (51.0, "page_turn", 0.75, False),
        (55.5, "dice_clatter", 0.85, False),
        (56.5, "dice_crit_success", 0.95, True),
        (61.0, "page_turn", 0.75, False),
        # 第 3 章冥界血坑与冷雾岸
        (67.0, "page_turn", 0.75, False),
        (71.5, "vital_danger", 1.00, True),
        (76.0, "page_turn", 0.75, False),
        # 第 4 章塞壬黑镜海 + 海峡碎骰
        (83.0, "page_turn", 0.75, False),
        (92.0, "dice_clatter", 0.85, False),
        (93.1, "dice_shatter", 1.00, True),
        # 第 5 章伊塔卡拉弓 + 《归人》晨风
        (103.0, "page_turn", 0.75, False),
        (106.0, "bow_twang", 0.95, True),
        (112.0, "page_turn", 0.75, False),
        (114.5, "homecomer_breeze", 0.90, True),
    ]

    cmd = [FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error"]
    # 输入 0..len(amb_sequence)-1：环境音
    for amb_name, dur in amb_sequence:
        cmd += ["-stream_loop", "-1", "-t", f"{dur:.2f}", "-i", str(AMBIENCE_DIR / f"{amb_name}.mp3")]

    # 输入 len(amb_sequence)..：SFX 事件
    sfx_input_start = len(amb_sequence)
    for _, sfx_name, _, _ in sfx_timeline:
        cmd += ["-i", str(SFX_DIR / f"{sfx_name}.mp3")]

    filters: list[str] = []

    # 1. 串联 8 段环境音景（2s 等功率 acrossfade）
    prev = "[0:a]"
    for idx in range(1, len(amb_sequence)):
        nxt = f"[amb_cf_{idx}]"
        filters.append(f"{prev}[{idx}:a]acrossfade=d=2.0:c1=tri:c2=tri{nxt}")
        prev = nxt

    # 构造 ambienceDuck 动态衰减表达式（大冲击 / 濒危心跳 / 碎骰 / 弓弦期间压低环境音 5.5 dB）
    duck_terms = [
        f"between(t,{t0:.2f},{t0 + 1.45:.2f})"
        for t0, _, _, ducks in sfx_timeline
        if ducks
    ]
    duck_cond = "+".join(duck_terms)
    duck_expr = f"if(gt({duck_cond},0),0.53,1.0)"
    filters.append(
        f"{prev}atrim=0:120,asetpts=PTS-STARTPTS,"
        f"volume='{amb_bus_g:.5f}*{duck_expr}':eval=frame[amb_bus]"
    )

    # 2. 延时并按 SFX 总线增益缩放所有交互 SFX
    sfx_labels: list[str] = []
    for idx, (t0, _, clip_vol, _) in enumerate(sfx_timeline):
        in_idx = sfx_input_start + idx
        ms = int(round(t0 * 1000))
        g = sfx_bus_g * clip_vol
        lbl = f"[sfx_{idx}]"
        filters.append(f"[{in_idx}:a]volume={g:.5f},adelay={ms}|{ms},apad=whole_dur=120[sfx_{idx}]")
        sfx_labels.append(lbl)

    # 3. 混合 ambience_bus + 全部 SFX（normalize=0 保持精确绝对总线增益），通过 Master -1.5 dB Limiter
    all_inputs = "[amb_bus]" + "".join(sfx_labels)
    total_streams = 1 + len(sfx_labels)
    limiter_ceiling = 10.0 ** (-1.5 / 20.0)
    filters.append(
        f"{all_inputs}amix=inputs={total_streams}:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit={limiter_ceiling:.5f}:attack=3:release=150:level=false[mix_out]"
    )

    cmd += [
        "-filter_complex",
        ";".join(filters),
        "-map",
        "[mix_out]",
        "-ar",
        "44100",
        "-ac",
        "2",
        "-t",
        "120",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True)


def main() -> int:
    if not Path(FFMPEG_BIN).exists():
        print(f"[FAIL] ffmpeg not found at {FFMPEG_BIN}", file=sys.stderr)
        return 1

    errors: list[str] = []
    rows: list[dict[str, object]] = []

    all_audio_files = sorted(p for p in AUDIO_DIR.rglob("*") if p.is_file())
    total_bytes = sum(p.stat().st_size for p in all_audio_files)
    if total_bytes >= MAX_TOTAL_BYTES:
        errors.append(
            f"Total public/audio/ size {total_bytes:,} bytes exceeds 8 MB limit ({MAX_TOTAL_BYTES:,} bytes)."
        )

    print("=" * 92)
    print("  The Odyssey v4.0 — EBU R128 Audio Loudness & True-Peak Verification Gate (T4.1)")
    print("=" * 92)
    print(f"{'Type':<6} {'Asset ID':<24} {'Dur':>6} {'Size':>9} {'Integrated':>12} {'True Peak':>11} {'Gate':>8}")
    print("-" * 92)

    for name in EXPECTED_AMBIENCE:
        path = AMBIENCE_DIR / f"{name}.mp3"
        if not path.exists():
            errors.append(f"Missing ambience asset: {path.relative_to(ROOT)}")
            continue
        lufs, tp, dur = measure_ebur128(path)
        ok_lufs = LUFS_MIN <= lufs <= LUFS_MAX
        ok_tp = tp <= TRUE_PEAK_MAX
        status = "PASS" if (ok_lufs and ok_tp) else "FAIL"
        if not ok_lufs:
            errors.append(f"{name}: Integrated {lufs:.2f} LUFS out of [{LUFS_MIN}, {LUFS_MAX}]")
        if not ok_tp:
            errors.append(f"{name}: True Peak {tp:.2f} dBTP > {TRUE_PEAK_MAX} dBTP")
        size = path.stat().st_size
        rows.append(
            {
                "type": "AMB",
                "id": name,
                "path": str(path.relative_to(ROOT)),
                "duration_sec": dur,
                "bytes": size,
                "lufs": lufs,
                "true_peak_dbtp": tp,
                "status": status,
            }
        )
        print(f"{'AMB':<6} {name:<24} {dur:>5.2f}s {size / 1024:>7.1f}KB {lufs:>9.2f} LUFS {tp:>8.2f} dB {status:>8}")

    for name in EXPECTED_SFX:
        path = SFX_DIR / f"{name}.mp3"
        if not path.exists():
            errors.append(f"Missing SFX asset: {path.relative_to(ROOT)}")
            continue
        lufs, tp, dur = measure_ebur128(path)
        ok_tp = tp <= TRUE_PEAK_MAX
        status = "PASS" if ok_tp else "FAIL"
        if not ok_tp:
            errors.append(f"{name}: True Peak {tp:.2f} dBTP > {TRUE_PEAK_MAX} dBTP")
        size = path.stat().st_size
        rows.append(
            {
                "type": "SFX",
                "id": name,
                "path": str(path.relative_to(ROOT)),
                "duration_sec": dur,
                "bytes": size,
                "lufs": lufs,
                "true_peak_dbtp": tp,
                "status": status,
            }
        )
        lufs_disp = "  (<0.4s)" if lufs <= -69.5 else f"{lufs:>9.2f}"
        print(f"{'SFX':<6} {name:<24} {dur:>5.2f}s {size / 1024:>7.1f}KB {lufs_disp} LUFS {tp:>8.2f} dB {status:>8}")

    print("-" * 92)
    with tempfile.TemporaryDirectory(prefix="odyssey-mix-verify-") as tmpdir:
        session_wav = Path(tmpdir) / "gameplay_session_120s.wav"
        build_120s_session_mix(session_wav)
        sess_lufs, sess_tp, sess_dur = measure_ebur128(session_wav)
        ok_sess_lufs = LUFS_MIN <= sess_lufs <= LUFS_MAX
        ok_sess_tp = sess_tp <= TRUE_PEAK_MAX
        sess_status = "PASS" if (ok_sess_lufs and ok_sess_tp) else "FAIL"
        if not ok_sess_lufs:
            errors.append(
                f"120s gameplay mix session Integrated {sess_lufs:.2f} LUFS out of [{LUFS_MIN}, {LUFS_MAX}]"
            )
        if not ok_sess_tp:
            errors.append(
                f"120s gameplay mix session True Peak {sess_tp:.2f} dBTP > {TRUE_PEAK_MAX} dBTP"
            )
        print(
            f"{'MIX':<6} {'120s_gameplay_session':<24} {sess_dur:>5.1f}s {'(in-mem)':>9} "
            f"{sess_lufs:>9.2f} LUFS {sess_tp:>8.2f} dB {sess_status:>8}"
        )

    print("=" * 92)
    size_mb = total_bytes / (1024 * 1024)
    print(
        f"Total public/audio/ size: {size_mb:.2f} MB ({total_bytes:,} bytes) / Budget: 8.00 MB "
        f"[{'PASS' if total_bytes < MAX_TOTAL_BYTES else 'FAIL'}]"
    )

    if os.environ.get("ODYSSEY_VERIFY_JSON_OUT"):
        summary = {
            "total_bytes": total_bytes,
            "total_mb": round(size_mb, 3),
            "session_120s": {
                "duration_sec": sess_dur,
                "lufs": sess_lufs,
                "true_peak_dbtp": sess_tp,
                "status": sess_status,
            },
            "assets": rows,
        }
        Path(os.environ["ODYSSEY_VERIFY_JSON_OUT"]).write_text(
            json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
        )

    if errors:
        print("\n[FAIL] Loudness verification failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("[PASS] All 7 ambience loops, 10 SFX, and 120s gameplay mix session passed -24 LUFS (+/-2) & <= -1 dBTP!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
