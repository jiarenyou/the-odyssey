#!/usr/bin/env python3
"""
《奥德赛：无名之舟》v4.0 — M4 Track A 正式音频母带生成脚本（T4.1）

使用纯数学/物理建模 DSP（NumPy + SciPy）与 FFmpeg（libmp3lame）生成：
  - 7 段无缝循环章节环境音景（public/audio/ambience/*.mp3，16s 立体声 44.1kHz，目标 -24.0 LUFS / <= -2.5 dBTP）
  - 10 段高辨识度交互 SFX（public/audio/sfx/*.mp3，立体声 44.1kHz，目标 <= -2.0 dBTP）

零第三方音频采样依赖，100% 确定性种子可复现。
运行方式：
  /opt/homebrew/bin/uv run --with numpy --with scipy python3 scripts/generate-audio.py
"""

from __future__ import annotations

import json
import math
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
AMBIENCE_DIR = AUDIO_DIR / "ambience"
SFX_DIR = AUDIO_DIR / "sfx"

FFMPEG_BIN = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"


# ============================================================================
# 基础 DSP 原语
# ============================================================================

def make_rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(seed)


def pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """频域 1/sqrt(f) 粉红噪声。"""
    white = rng.standard_normal(n)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    scale = np.ones_like(freqs)
    scale[1:] = 1.0 / np.sqrt(freqs[1:])
    scale[0] = 0.0
    out = np.fft.irfft(spec * scale, n=n)
    out /= max(1e-9, np.max(np.abs(out)))
    return out


def brown_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """频域 1/f 褐噪声（带 22 Hz 次声高通防止直流漂移）。"""
    white = rng.standard_normal(n)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    scale = np.zeros_like(freqs)
    mask = freqs >= 22.0
    scale[mask] = 1.0 / freqs[mask]
    out = np.fft.irfft(spec * scale, n=n)
    out /= max(1e-9, np.max(np.abs(out)))
    return out


def butter_filter(
    x: np.ndarray,
    kind: str,
    cutoff: float | tuple[float, float],
    order: int = 3,
) -> np.ndarray:
    nyq = 0.5 * SR
    if isinstance(cutoff, tuple):
        wn = [max(1e-4, min(0.995, c / nyq)) for c in cutoff]
    else:
        wn = max(1e-4, min(0.995, cutoff / nyq))
    sos = signal.butter(order, wn, btype=kind, output="sos")
    return signal.sosfilt(sos, x)


def peaking_resonator(
    x: np.ndarray, freq: float, q: float = 4.0, gain: float = 1.0
) -> np.ndarray:
    b, a = signal.iirpeak(max(20.0, min(SR * 0.45, freq)) / (0.5 * SR), q)
    return signal.lfilter(b, a, x) * gain


def stereo_reverb(
    stereo: np.ndarray,
    rt60: float = 1.6,
    wet: float = 0.35,
    damping_hz: float = 3600.0,
    seed: int = 999,
) -> np.ndarray:
    """轻量立体声指数衰减漫反射卷积混响。"""
    rng = make_rng(seed)
    ir_len = int(SR * min(3.2, rt60 * 1.15))
    t = np.arange(ir_len) / SR
    decay = np.exp(-6.907755 * t / max(0.15, rt60))
    # 预延迟 18ms，减少直达声浑浊
    pre = int(SR * 0.018)
    out = np.zeros_like(stereo)
    for ch in range(2):
        ir = rng.standard_normal(ir_len) * decay
        ir[:pre] *= 0.08
        ir = butter_filter(ir, "lowpass", damping_hz, order=2)
        ir /= max(1e-9, np.sqrt(np.sum(ir * ir)))
        conv = signal.fftconvolve(stereo[:, ch], ir, mode="full")[: stereo.shape[0]]
        out[:, ch] = stereo[:, ch] * (1.0 - wet) + conv * wet
    return out


def seamless_loop_crossfade(stereo: np.ndarray, loop_sec: float, fade_sec: float = 2.5) -> np.ndarray:
    """将长度 >= loop_sec + fade_sec 的立体声信号做等功率余弦首尾交叉淡化，输出严格 loop_sec 长度的无缝循环。"""
    loop_n = int(round(loop_sec * SR))
    fade_n = int(round(fade_sec * SR))
    assert stereo.shape[0] >= loop_n + fade_n, "Input too short for seamless crossfade"
    body = stereo[:loop_n].copy()
    tail = stereo[loop_n : loop_n + fade_n]
    phase = np.linspace(0.0, 0.5 * math.pi, fade_n, endpoint=False)[:, None]
    fade_in = np.sin(phase)
    fade_out = np.cos(phase)
    body[:fade_n] = body[:fade_n] * fade_in + tail * fade_out
    # 去直流偏置
    body -= np.mean(body, axis=0, keepdims=True)
    return body


def add_stereo_burst(
    buf: np.ndarray,
    start_idx: int,
    mono_burst: np.ndarray,
    pan: float = 0.0,
    gain: float = 1.0,
) -> None:
    """恒功率声像叠加一段短音频到立体声缓冲中（越界自动裁切）。"""
    n = len(mono_burst)
    if start_idx >= buf.shape[0] or start_idx + n <= 0:
        return
    src_start = max(0, -start_idx)
    dst_start = max(0, start_idx)
    copy_n = min(n - src_start, buf.shape[0] - dst_start)
    if copy_n <= 0:
        return
    p = max(-1.0, min(1.0, pan))
    angle = (p + 1.0) * 0.25 * math.pi
    gl = math.cos(angle) * gain
    gr = math.sin(angle) * gain
    seg = mono_burst[src_start : src_start + copy_n]
    buf[dst_start : dst_start + copy_n, 0] += seg * gl
    buf[dst_start : dst_start + copy_n, 1] += seg * gr


def plucked_lyre_note(
    freq: float, duration: float, brightness: float = 0.6, rng: np.random.Generator | None = None
) -> np.ndarray:
    """古希腊里拉琴/竖琴自然拨弦泛音模型。"""
    n = int(SR * duration)
    t = np.arange(n) / SR
    out = np.zeros(n)
    harmonics = [
        (1.0, 1.0, 0.9),
        (2.0, 0.48 * brightness, 1.5),
        (3.0, 0.24 * brightness, 2.3),
        (4.0, 0.12 * brightness, 3.2),
        (5.0, 0.06 * brightness, 4.4),
    ]
    for mult, amp, decay_rate in harmonics:
        f = freq * mult
        if f >= SR * 0.42:
            continue
        env = (1.0 - np.exp(-t / 0.006)) * np.exp(-t * decay_rate)
        detune = 1.0 + (0.0008 * mult)
        out += amp * env * np.sin(2.0 * math.pi * f * detune * t)
    if rng is not None:
        # 拨弦指尖短暂噪声瞬态
        pluck_n = min(n, int(SR * 0.018))
        pluck = butter_filter(rng.standard_normal(pluck_n), "bandpass", (1200, 4800), order=2)
        pluck *= np.exp(-np.arange(pluck_n) / (SR * 0.004)) * 0.09
        out[:pluck_n] += pluck
    return out


def soft_limit(stereo: np.ndarray, ceiling_db: float = -2.0) -> np.ndarray:
    """平滑 tanh 软限幅保护，确保波形不削波且留足真峰值余量。"""
    ceiling = 10.0 ** (ceiling_db / 20.0)
    peak = float(np.max(np.abs(stereo)))
    if peak <= ceiling:
        return stereo
    # 柔和压缩超阈部分
    scaled = stereo / ceiling
    limited = np.tanh(scaled * 0.92) / math.tanh(0.92)
    return limited * ceiling


# ============================================================================
# 7 段无缝循环环境音景合成（16s）
# ============================================================================

def gen_amb_horse_creak() -> np.ndarray:
    """序章木马腹舱：柏木肋骨呼吸挤压、低频松脂共鸣、极远处城墙闷火微响。"""
    rng = make_rng(101)
    loop_sec, fade_sec = 16.0, 2.6
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 封闭柏木腹舱共鸣底噪（左右非相关）
    for ch in range(2):
        bn = brown_noise(total_n, rng)
        cavity = butter_filter(bn, "bandpass", (38, 220), order=3)
        # 木腔模态共振
        cavity += peaking_resonator(cavity, 86.0 + ch * 4.0, q=5.0, gain=0.45)
        cavity += peaking_resonator(cavity, 148.0 - ch * 5.0, q=4.5, gain=0.28)
        breath = 0.78 + 0.22 * np.sin(2.0 * math.pi * (0.125 * t + ch * 0.15))
        buf[:, ch] += cavity * breath * 0.65

    # 2. 柏木肋骨缓慢挤压吱呀声（低频木纹摩擦 + 谐振包络）
    creak_times = [1.4, 4.7, 7.9, 10.8, 13.6, 16.8]
    for idx, ct in enumerate(creak_times):
        dur = rng.uniform(0.95, 1.65)
        cn = int(SR * dur)
        tt = np.arange(cn) / SR
        f0 = rng.uniform(74.0, 128.0)
        glide = f0 * (1.0 + 0.18 * np.sin(math.pi * tt / dur))
        phase = 2.0 * math.pi * np.cumsum(glide) / SR
        # 锯齿状黏滑摩擦波形经过木体带通滤波
        raw = np.sin(phase) + 0.45 * np.sin(2.0 * phase) + 0.25 * np.sin(3.0 * phase)
        grain = 0.65 + 0.35 * np.sin(2.0 * math.pi * rng.uniform(11.0, 19.0) * tt)
        wood = butter_filter(raw * grain, "bandpass", (95, 560), order=2)
        env = np.sin(math.pi * tt / dur) ** 1.6
        pan = -0.55 if idx % 2 == 0 else 0.55
        add_stereo_burst(buf, int(ct * SR), wood * env, pan=pan, gain=0.22)

    # 3. 极远处城墙闷火微响与偶尔火星
    for ch in range(2):
        distant = butter_filter(pink_noise(total_n, rng), "bandpass", (90, 340), order=2)
        flicker = 0.6 + 0.4 * butter_filter(rng.standard_normal(total_n), "lowpass", 2.5, order=2)
        buf[:, ch] += distant * np.clip(flicker, 0.2, 1.2) * 0.16

    for _ in range(26):
        pos = int(rng.uniform(0.2, loop_sec + fade_sec - 0.2) * SR)
        plen = int(SR * rng.uniform(0.015, 0.04))
        pop = butter_filter(rng.standard_normal(plen), "bandpass", (600, 1450), order=2)
        pop *= np.exp(-np.arange(plen) / (SR * 0.008))
        add_stereo_burst(buf, pos, pop, pan=rng.uniform(-0.7, 0.7), gain=rng.uniform(0.04, 0.09))

    buf = stereo_reverb(buf, rt60=0.85, wet=0.24, damping_hz=1200.0, seed=102)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_cave_fire() -> np.ndarray:
    """第 1 章巨人洞穴：岩洞深邃混响、篝火木柴噼啪、低沉沉睡呼吸声场。"""
    rng = make_rng(201)
    loop_sec, fade_sec = 16.0, 2.6
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 石灰岩洞低沉空气共鸣
    for ch in range(2):
        cave = butter_filter(brown_noise(total_n, rng), "bandpass", (32, 185), order=3)
        cave += peaking_resonator(cave, 68.0 + ch * 3.0, q=6.0, gain=0.4)
        buf[:, ch] += cave * 0.55

    # 2. 火塘篝火温暖轰鸣（偏向微左侧）
    fire_l = butter_filter(pink_noise(total_n, rng), "bandpass", (130, 620), order=2)
    fire_r = butter_filter(pink_noise(total_n, rng), "bandpass", (140, 580), order=2)
    mod_l = np.clip(0.75 + 0.35 * butter_filter(rng.standard_normal(total_n), "lowpass", 4.5, order=2), 0.3, 1.4)
    mod_r = np.clip(0.75 + 0.35 * butter_filter(rng.standard_normal(total_n), "lowpass", 4.2, order=2), 0.3, 1.4)
    buf[:, 0] += fire_l * mod_l * 0.34
    buf[:, 1] += fire_r * mod_r * 0.28

    # 3. 湿松枝噼啪爆裂与细碎火星
    for _ in range(95):
        pos = int(rng.uniform(0.1, loop_sec + fade_sec - 0.1) * SR)
        plen = int(SR * rng.uniform(0.012, 0.042))
        fc = rng.uniform(1350.0, 4100.0)
        pop = butter_filter(rng.standard_normal(plen), "bandpass", (fc * 0.72, min(7200.0, fc * 1.32)), order=2)
        pop *= np.exp(-np.arange(plen) / (SR * rng.uniform(0.003, 0.011)))
        add_stereo_burst(buf, pos, pop, pan=rng.uniform(-0.65, 0.35), gain=rng.uniform(0.06, 0.2))

    # 4. 巨人深沉沉睡呼吸声场（每 4 秒一次缓慢低频洞穴气流起伏，偏右）
    breath_rate = 0.25  # 16s 刚好 4 周期，天然对齐循环
    inhale = np.maximum(0.0, np.sin(2.0 * math.pi * breath_rate * t)) ** 2.2
    exhale = np.maximum(0.0, -np.sin(2.0 * math.pi * breath_rate * t)) ** 1.8
    snore_bed = butter_filter(pink_noise(total_n, rng), "bandpass", (75, 290), order=3)
    snore_rumble = np.sin(2.0 * math.pi * 54.0 * t + 0.6 * np.sin(2.0 * math.pi * 11.0 * t)) * 0.14
    breath_sig = (snore_bed * (0.45 * inhale + 0.72 * exhale) + snore_rumble * inhale) * 0.28
    buf[:, 0] += breath_sig * 0.55
    buf[:, 1] += breath_sig * 0.85

    buf = stereo_reverb(buf, rt60=1.85, wet=0.34, damping_hz=2400.0, seed=202)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_storm_sea() -> np.ndarray:
    """第 1/4 章黑海与海峡怒涛：立体声起伏狂浪、船板吱呀、深海风暴低鸣。"""
    rng = make_rng(301)
    loop_sec, fade_sec = 16.0, 2.8
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 深海风暴低频怒潮底音
    for ch in range(2):
        sub = butter_filter(brown_noise(total_n, rng), "bandpass", (34, 165), order=3)
        swell = 0.65 + 0.35 * np.sin(2.0 * math.pi * (0.125 * t + ch * 0.22))
        buf[:, ch] += sub * swell * 0.72

    # 2. 立体声浪涌冲刷（低-中-高三频段错相起伏，营造海浪拍舷感）
    wave_env_l = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.1875 * t)) ** 1.7
    wave_env_r = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.1875 * t + 1.35)) ** 1.7
    surf_mid_l = butter_filter(pink_noise(total_n, rng), "bandpass", (180, 920), order=2)
    surf_mid_r = butter_filter(pink_noise(total_n, rng), "bandpass", (190, 960), order=2)
    spray_l = butter_filter(pink_noise(total_n, rng), "bandpass", (950, 3200), order=2)
    spray_r = butter_filter(pink_noise(total_n, rng), "bandpass", (1000, 3400), order=2)

    buf[:, 0] += surf_mid_l * wave_env_l * 0.42 + spray_l * (wave_env_l ** 2.4) * 0.18
    buf[:, 1] += surf_mid_r * wave_env_r * 0.42 + spray_r * (wave_env_r ** 2.4) * 0.18

    # 3. 桅杆索具风暴啸叫（柔和带通共振，避免刺耳）
    wind = pink_noise(total_n, rng)
    howl_l = peaking_resonator(butter_filter(wind, "bandpass", (240, 560), order=3), 360.0, q=5.5, gain=0.18)
    howl_r = peaking_resonator(butter_filter(pink_noise(total_n, rng), "bandpass", (260, 620), order=3), 415.0, q=5.5, gain=0.16)
    gust = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.125 * t + 0.7))
    buf[:, 0] += howl_l * gust * 0.45
    buf[:, 1] += howl_r * (1.1 - 0.5 * gust) * 0.45

    # 4. 船壳木板在浪谷中受压吱呀
    for idx, ct in enumerate([2.1, 6.4, 10.7, 14.9]):
        dur = 0.85
        cn = int(SR * dur)
        tt = np.arange(cn) / SR
        f0 = 96.0 + idx * 11.0
        sig = np.sin(2.0 * math.pi * f0 * tt) + 0.4 * np.sin(4.0 * math.pi * f0 * tt)
        sig = butter_filter(sig, "bandpass", (110, 480), order=2) * (np.sin(math.pi * tt / dur) ** 1.5)
        add_stereo_burst(buf, int(ct * SR), sig, pan=-0.4 if idx % 2 == 0 else 0.4, gain=0.15)

    buf = stereo_reverb(buf, rt60=1.2, wet=0.22, damping_hz=2600.0, seed=302)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_circe_hearth() -> np.ndarray:
    """第 2 章喀耳刻之岛：温暖琥珀壁炉松柴、古希腊里拉琴泛音和弦与微风织机声。"""
    rng = make_rng(401)
    loop_sec, fade_sec = 16.0, 2.8
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 温暖壁炉松柴底色
    for ch in range(2):
        hearth = butter_filter(brown_noise(total_n, rng), "bandpass", (55, 290), order=2)
        mod = np.clip(0.8 + 0.22 * butter_filter(rng.standard_normal(total_n), "lowpass", 3.2, order=2), 0.4, 1.3)
        buf[:, ch] += hearth * mod * 0.38

    for _ in range(52):
        pos = int(rng.uniform(0.1, loop_sec + fade_sec - 0.1) * SR)
        plen = int(SR * rng.uniform(0.01, 0.03))
        pop = butter_filter(rng.standard_normal(plen), "bandpass", (1600, 3800), order=2)
        pop *= np.exp(-np.arange(plen) / (SR * 0.006))
        add_stereo_burst(buf, pos, pop, pan=rng.uniform(-0.45, 0.45), gain=rng.uniform(0.03, 0.09))

    # 2. 温暖蜂蜜琥珀背景铺底（Dorian A2/E3/A3 柔弦长音）
    pad = (
        0.55 * np.sin(2.0 * math.pi * 110.0 * t)
        + 0.35 * np.sin(2.0 * math.pi * 164.81 * t + 0.4)
        + 0.25 * np.sin(2.0 * math.pi * 220.0 * t + 1.1)
    )
    pad_lfo = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.125 * t)
    buf[:, 0] += pad * pad_lfo * 0.11
    buf[:, 1] += pad * (1.15 - 0.45 * pad_lfo) * 0.11

    # 3. 古希腊里拉琴悠缓拨弦乐句（A Dorian：A3, C4, D4, E4, G4, A4）
    lyre_events = [
        (0.6, 220.00, -0.35),
        (1.9, 329.63, 0.25),
        (3.4, 293.66, -0.15),
        (5.1, 440.00, 0.35),
        (6.8, 392.00, -0.30),
        (8.5, 329.63, 0.20),
        (10.2, 261.63, -0.25),
        (12.0, 293.66, 0.30),
        (13.8, 329.63, -0.10),
        (15.2, 220.00, 0.15),
        (16.6, 220.00, -0.35),
        (17.9, 329.63, 0.25),
    ]
    for onset, freq, pan in lyre_events:
        if onset >= loop_sec + fade_sec - 0.2:
            continue
        note = plucked_lyre_note(freq, 2.8, brightness=0.58, rng=rng)
        add_stereo_burst(buf, int(onset * SR), note, pan=pan, gain=0.17)

    # 4. 庭院微风与远处木织机轻柔穿梭声
    breeze_l = butter_filter(pink_noise(total_n, rng), "bandpass", (320, 1100), order=2)
    breeze_r = butter_filter(pink_noise(total_n, rng), "bandpass", (340, 1150), order=2)
    sway = 0.4 + 0.6 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.0625 * t))
    buf[:, 0] += breeze_l * sway * 0.08
    buf[:, 1] += breeze_r * (1.2 - 0.5 * sway) * 0.08

    for step in np.arange(0.8, loop_sec + fade_sec - 0.4, 2.0):
        shuttle_n = int(SR * 0.18)
        tt = np.arange(shuttle_n) / SR
        swish = butter_filter(pink_noise(shuttle_n, rng), "bandpass", (420, 1250), order=2)
        swish *= np.sin(math.pi * tt / 0.18) ** 1.8
        add_stereo_burst(buf, int(step * SR), swish, pan=0.45 if int(step) % 2 == 0 else -0.45, gain=0.06)

    buf = stereo_reverb(buf, rt60=2.1, wet=0.42, damping_hz=3000.0, seed=402)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_underworld_wind() -> np.ndarray:
    """第 3 章冥界血坑与冷雾岸：E2 空灵极寒冥风、冰晶微鸣与幽深河水低咽。"""
    rng = make_rng(501)
    loop_sec, fade_sec = 16.0, 2.8
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. E2 (82.41 Hz) + B2 (123.47 Hz) 极寒空洞冥风持续低鸣（微失谐拍频）
    e2_l = (
        0.70 * np.sin(2.0 * math.pi * 82.41 * t)
        + 0.28 * np.sin(2.0 * math.pi * 123.47 * t + 0.5)
        + 0.12 * np.sin(2.0 * math.pi * 164.81 * t)
    )
    e2_r = (
        0.70 * np.sin(2.0 * math.pi * 82.72 * t + 0.8)
        + 0.28 * np.sin(2.0 * math.pi * 123.12 * t)
        + 0.12 * np.sin(2.0 * math.pi * 165.10 * t + 1.1)
    )
    drone_env = 0.72 + 0.28 * np.sin(2.0 * math.pi * 0.0625 * t)
    buf[:, 0] += e2_l * drone_env * 0.24
    buf[:, 1] += e2_r * (1.1 - 0.35 * drone_env) * 0.24

    # 2. 极寒雾风（窄带空洞共振呼啸）
    for ch, center in enumerate([275.0, 330.0]):
        wn = pink_noise(total_n, rng)
        wind = butter_filter(wn, "bandpass", (160, 780), order=2)
        wind += peaking_resonator(wind, center, q=6.5, gain=0.35)
        gust = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.125 * t + ch * 1.4))
        buf[:, ch] += wind * gust * 0.34

    # 3. 碎冰与冷雾晶铃微鸣（稀疏空灵高泛音）
    ice_notes = [
        (1.2, 659.25, -0.55),
        (4.3, 987.77, 0.50),
        (7.6, 739.99, -0.35),
        (10.9, 1318.51, 0.60),
        (13.8, 659.25, -0.45),
        (17.1, 987.77, 0.40),
    ]
    for onset, freq, pan in ice_notes:
        if onset >= loop_sec + fade_sec - 0.3:
            continue
        dur = 3.2
        nn = int(SR * dur)
        tt = np.arange(nn) / SR
        env = (1.0 - np.exp(-tt / 0.22)) * np.exp(-tt * 0.95)
        chime = (
            np.sin(2.0 * math.pi * freq * tt)
            + 0.32 * np.sin(2.0 * math.pi * freq * 2.003 * tt) * np.exp(-tt * 1.4)
        ) * env
        add_stereo_burst(buf, int(onset * SR), chime, pan=pan, gain=0.095)

    # 4. 幽深冥河暗流低咽拍石
    river_l = butter_filter(brown_noise(total_n, rng), "bandpass", (60, 240), order=2)
    river_r = butter_filter(brown_noise(total_n, rng), "bandpass", (65, 250), order=2)
    lap = 0.55 + 0.45 * np.sin(2.0 * math.pi * 0.25 * t + 0.5)
    buf[:, 0] += river_l * lap * 0.28
    buf[:, 1] += river_r * (1.1 - 0.4 * lap) * 0.28

    buf = stereo_reverb(buf, rt60=2.8, wet=0.48, damping_hz=2600.0, seed=502)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_siren_sea() -> np.ndarray:
    """第 4 章塞壬黑镜海：死寂青铜水面微颤、空灵凄美多声部女声和弦泛音。"""
    rng = make_rng(601)
    loop_sec, fade_sec = 16.0, 2.8
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 死寂青铜镜面海微颤（极暗低中频玻璃般静止水纹）
    for ch in range(2):
        still = butter_filter(brown_noise(total_n, rng), "bandpass", (42, 195), order=3)
        shimmer = butter_filter(pink_noise(total_n, rng), "bandpass", (380, 920), order=3)
        ripple = 0.65 + 0.35 * np.sin(2.0 * math.pi * (0.0625 * t + ch * 0.33))
        buf[:, ch] += still * 0.45 + shimmer * ripple * 0.08

    # 2. 空灵凄美多声部塞壬人声共振峰（E Phrygian/Aeolian：E4, G4, B4, C5, F5）
    def vocal_pad_voice(f0: float, vib_hz: float, vib_depth: float, formants: list[tuple[float, float]]) -> np.ndarray:
        vib = 1.0 + vib_depth * np.sin(2.0 * math.pi * vib_hz * t)
        phase = 2.0 * math.pi * np.cumsum(f0 * vib) / SR
        # 柔和人声喉源谐波（基频 + 2~6 次递减泛音）
        src = np.zeros(total_n)
        for k in range(1, 7):
            src += (1.0 / (k ** 1.25)) * np.sin(k * phase)
        # 轻微气息声
        src += butter_filter(pink_noise(total_n, rng), "bandpass", (500, 2200), order=2) * 0.09
        voiced = np.zeros(total_n)
        for ff, qq in formants:
            voiced += peaking_resonator(src, ff, q=qq, gain=0.6)
        return butter_filter(voiced, "lowpass", 2800.0, order=2)

    # 三声部错落渐起渐落（对齐 16s 循环）
    v1 = vocal_pad_voice(329.63, 4.8, 0.0055, [(420.0, 5.5), (950.0, 6.0)])  # E4 "oo/ah"
    v2 = vocal_pad_voice(392.00, 5.2, 0.0060, [(620.0, 5.0), (1180.0, 6.5)])  # G4 "ah"
    v3 = vocal_pad_voice(493.88, 5.5, 0.0050, [(520.0, 5.5), (1420.0, 7.0)])  # B4 airy
    v4 = vocal_pad_voice(523.25, 4.9, 0.0065, [(460.0, 6.0), (1250.0, 6.5)])  # C5 plaintive

    e1 = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.0625 * t))
    e2 = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.0625 * t + 1.8)) ** 1.5
    e3 = 0.20 + 0.80 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.125 * t + 0.6)) ** 2.0
    e4 = 0.10 + 0.90 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.0625 * t + 3.7)) ** 2.2

    buf[:, 0] += (v1 * e1 * 0.22 + v2 * e2 * 0.14 + v3 * e3 * 0.09 + v4 * e4 * 0.13)
    buf[:, 1] += (v1 * e1 * 0.18 + v2 * e2 * 0.21 + v3 * e3 * 0.15 + v4 * e4 * 0.08)

    # 低频深海镜面暗涌共鸣（E2）
    buf[:, 0] += np.sin(2.0 * math.pi * 82.41 * t) * 0.12
    buf[:, 1] += np.sin(2.0 * math.pi * 82.41 * t + 0.35) * 0.12

    buf = stereo_reverb(buf, rt60=3.0, wet=0.52, damping_hz=3200.0, seed=602)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


def gen_amb_ithaca_dawn() -> np.ndarray:
    """第 5 章伊塔卡与《归人》晨光：温和清晨爱琴海浪、橄榄树叶沙沙与温暖五声晨光泛音。"""
    rng = make_rng(701)
    loop_sec, fade_sec = 16.0, 2.8
    total_n = int((loop_sec + fade_sec) * SR)
    t = np.arange(total_n) / SR
    buf = np.zeros((total_n, 2))

    # 1. 清晨温和爱琴海浪（舒缓的 8 秒潮汐呼吸，左轻右缓）
    tide_l = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.125 * t)) ** 1.6
    tide_r = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.125 * t + 0.65)) ** 1.6
    sea_low_l = butter_filter(brown_noise(total_n, rng), "bandpass", (55, 280), order=2)
    sea_low_r = butter_filter(brown_noise(total_n, rng), "bandpass", (55, 290), order=2)
    sea_foam_l = butter_filter(pink_noise(total_n, rng), "bandpass", (320, 1450), order=2)
    sea_foam_r = butter_filter(pink_noise(total_n, rng), "bandpass", (340, 1500), order=2)

    buf[:, 0] += sea_low_l * tide_l * 0.38 + sea_foam_l * (tide_l ** 2.0) * 0.16
    buf[:, 1] += sea_low_r * tide_r * 0.38 + sea_foam_r * (tide_r ** 2.0) * 0.16

    # 2. 橄榄树叶在清晨海风中轻柔沙沙声
    leaf_env = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.1875 * t + 1.1))
    leaf_l = butter_filter(pink_noise(total_n, rng), "bandpass", (1650, 4200), order=2)
    leaf_r = butter_filter(pink_noise(total_n, rng), "bandpass", (1750, 4400), order=2)
    buf[:, 0] += leaf_l * leaf_env * 0.055
    buf[:, 1] += leaf_r * (1.15 - 0.45 * leaf_env) * 0.055

    # 3. 温暖大调五声晨光泛音（C Major Pentatonic：C3, G3, C4, E4, G4, A4, D5）
    pad = (
        0.55 * np.sin(2.0 * math.pi * 130.81 * t)
        + 0.40 * np.sin(2.0 * math.pi * 196.00 * t + 0.3)
        + 0.32 * np.sin(2.0 * math.pi * 261.63 * t + 0.8)
        + 0.20 * np.sin(2.0 * math.pi * 329.63 * t + 1.4)
    )
    glow = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.0625 * t)
    buf[:, 0] += pad * glow * 0.14
    buf[:, 1] += pad * (1.1 - 0.3 * glow) * 0.14

    dawn_chimes = [
        (0.8, 261.63, -0.35),
        (3.1, 329.63, 0.30),
        (5.5, 392.00, -0.20),
        (8.0, 523.25, 0.40),
        (10.6, 440.00, -0.30),
        (13.1, 392.00, 0.25),
        (15.3, 293.66, -0.15),
        (16.8, 261.63, -0.35),
    ]
    for onset, freq, pan in dawn_chimes:
        if onset >= loop_sec + fade_sec - 0.2:
            continue
        note = plucked_lyre_note(freq, 3.2, brightness=0.48, rng=rng)
        add_stereo_burst(buf, int(onset * SR), note, pan=pan, gain=0.14)

    buf = stereo_reverb(buf, rt60=2.3, wet=0.40, damping_hz=3600.0, seed=702)
    return seamless_loop_crossfade(buf, loop_sec, fade_sec)


# ============================================================================
# 10 段高辨识度交互 SFX 合成
# ============================================================================

def gen_sfx_dice_clatter() -> np.ndarray:
    """象牙/骨骰多段清脆撞击滚动（两颗骰子在旧橡木桌上弹跳落定）。"""
    rng = make_rng(1001)
    dur = 0.78
    n = int(SR * dur)
    buf = np.zeros((n, 2))
    # (onset_sec, amp, pitch_hz, pan)
    hits = [
        (0.015, 0.95, 1380.0, -0.28),
        (0.068, 0.80, 1620.0, 0.22),
        (0.145, 0.72, 1290.0, -0.18),
        (0.220, 0.62, 1510.0, 0.26),
        (0.315, 0.48, 1210.0, -0.12),
        (0.410, 0.36, 1440.0, 0.14),
        (0.515, 0.22, 1180.0, 0.04),
    ]
    for onset, amp, f0, pan in hits:
        hn = int(SR * 0.065)
        tt = np.arange(hn) / SR
        # 象牙骨骰双模态清脆击响 + 木桌低频共鸣
        ivory = (
            np.sin(2.0 * math.pi * f0 * tt) * np.exp(-tt / 0.008)
            + 0.75 * np.sin(2.0 * math.pi * (f0 * 1.63) * tt) * np.exp(-tt / 0.005)
            + 0.45 * np.sin(2.0 * math.pi * (f0 * 2.41) * tt) * np.exp(-tt / 0.003)
        )
        wood_body = np.sin(2.0 * math.pi * 240.0 * tt) * np.exp(-tt / 0.014) * 0.55
        click_noise = butter_filter(rng.standard_normal(hn), "bandpass", (1800, 6400), order=2)
        click_noise *= np.exp(-tt / 0.004) * 0.75
        hit = (ivory + wood_body + click_noise) * amp
        add_stereo_burst(buf, int(onset * SR), hit, pan=pan, gain=0.65)
    buf = stereo_reverb(buf, rt60=0.45, wet=0.18, damping_hz=4500.0, seed=1002)
    return buf


def gen_sfx_dice_crit_success() -> np.ndarray:
    """神佑双 6：耀金古希腊竖琴上行泛音琶音。"""
    rng = make_rng(1011)
    dur = 1.65
    n = int(SR * dur)
    buf = np.zeros((n, 2))
    notes = [
        (0.01, 293.66, -0.35),
        (0.065, 369.99, -0.20),
        (0.125, 440.00, -0.05),
        (0.185, 587.33, 0.12),
        (0.245, 739.99, 0.25),
        (0.310, 880.00, 0.35),
    ]
    for onset, freq, pan in notes:
        sig = plucked_lyre_note(freq, dur - onset, brightness=0.85, rng=rng)
        add_stereo_burst(buf, int(onset * SR), sig, pan=pan, gain=0.46)
    # 顶部金色微光共鸣
    tt = np.arange(n) / SR
    shimmer = np.sin(2.0 * math.pi * 1174.66 * tt) * (1.0 - np.exp(-tt / 0.12)) * np.exp(-tt * 2.1)
    buf[:, 0] += shimmer * 0.10
    buf[:, 1] += shimmer * 0.10
    buf = stereo_reverb(buf, rt60=1.5, wet=0.35, damping_hz=5500.0, seed=1012)
    return buf


def gen_sfx_dice_success() -> np.ndarray:
    """成功：古青铜清鸣五度双音。"""
    rng = make_rng(1021)
    dur = 0.90
    n = int(SR * dur)
    buf = np.zeros((n, 2))
    for onset, freq, pan in [(0.01, 392.00, -0.2), (0.085, 587.33, 0.2)]:
        nn = int(SR * (dur - onset))
        tt = np.arange(nn) / SR
        bell = (
            np.sin(2.0 * math.pi * freq * tt) * np.exp(-tt * 3.6)
            + 0.42 * np.sin(2.0 * math.pi * (freq * 2.0) * tt) * np.exp(-tt * 6.5)
            + 0.18 * np.sin(2.0 * math.pi * (freq * 2.98) * tt) * np.exp(-tt * 10.0)
        ) * (1.0 - np.exp(-tt / 0.005))
        add_stereo_burst(buf, int(onset * SR), bell, pan=pan, gain=0.62)
    buf = stereo_reverb(buf, rt60=0.85, wet=0.25, damping_hz=4200.0, seed=1022)
    return buf


def gen_sfx_dice_fail() -> np.ndarray:
    """失败：沉闷橡木/陶片低叩与坠落回声。"""
    rng = make_rng(1031)
    dur = 0.52
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))
    freq = 168.0 * np.exp(-t * 3.2) + 58.0
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    thud = (np.sin(phase) + 0.35 * np.sin(2.0 * phase)) * (1.0 - np.exp(-t / 0.006)) * np.exp(-t * 8.5)
    scrape = butter_filter(rng.standard_normal(n), "bandpass", (220, 920), order=2) * np.exp(-t * 16.0) * 0.25
    add_stereo_burst(buf, int(0.01 * SR), thud + scrape, pan=0.0, gain=0.88)
    buf = stereo_reverb(buf, rt60=0.5, wet=0.2, damping_hz=1600.0, seed=1032)
    return buf


def gen_sfx_dice_crit_fail() -> np.ndarray:
    """大失败：沉重青铜裂响 + 不协和减五度低鸣。"""
    rng = make_rng(1041)
    dur = 1.15
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))
    # 不协和低音三全音下坠（A2 + Eb3 + Bb2）
    for f0, pan in [(110.0, -0.25), (155.56, 0.25), (116.54, 0.0)]:
        f = f0 * np.exp(-t * 0.65)
        ph = 2.0 * math.pi * np.cumsum(f) / SR
        tone = (np.sin(ph) + 0.5 * np.sin(2.0 * ph) + 0.3 * np.sin(3.0 * ph))
        tone = butter_filter(tone, "lowpass", 620.0, order=2)
        env = (1.0 - np.exp(-t / 0.012)) * np.exp(-t * 2.8)
        add_stereo_burst(buf, int(0.01 * SR), tone * env, pan=pan, gain=0.45)
    # 金属撞裂瞬态
    crash = butter_filter(rng.standard_normal(n), "bandpass", (420, 2200), order=2) * np.exp(-t * 9.0) * 0.5
    add_stereo_burst(buf, int(0.01 * SR), crash, pan=0.0, gain=0.55)
    buf = stereo_reverb(buf, rt60=1.1, wet=0.28, damping_hz=2000.0, seed=1042)
    return buf


def gen_sfx_dice_shatter() -> np.ndarray:
    """4.3 海峡双 6 碎骰：脆裂崩解 + 立体声碎石飞溅 + 冰冷寒风深渊回响。"""
    rng = make_rng(1051)
    dur = 1.45
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))

    # 1. 瞬态骨/瓷裂开爆裂声
    crack_n = int(SR * 0.16)
    ct = np.arange(crack_n) / SR
    crack = (
        butter_filter(rng.standard_normal(crack_n), "bandpass", (900, 4800), order=2) * np.exp(-ct / 0.018)
        + np.sin(2.0 * math.pi * 2450.0 * ct) * np.exp(-ct / 0.008) * 0.45
        + np.sin(2.0 * math.pi * 1620.0 * ct) * np.exp(-ct / 0.014) * 0.4
    )
    add_stereo_burst(buf, int(0.015 * SR), crack, pan=0.0, gain=0.95)

    # 2. 14 粒碎石/骨片向左右散落弹跳
    for i in range(14):
        onset = 0.045 + i * rng.uniform(0.025, 0.055)
        if onset >= dur - 0.1:
            break
        sn = int(SR * 0.05)
        st = np.arange(sn) / SR
        fc = rng.uniform(1400.0, 4600.0)
        shard = (
            np.sin(2.0 * math.pi * fc * st) * np.exp(-st / 0.006)
            + butter_filter(rng.standard_normal(sn), "bandpass", (fc * 0.7, min(7500.0, fc * 1.4)), order=2)
            * np.exp(-st / 0.009)
            * 0.8
        )
        pan = rng.uniform(-0.85, 0.85)
        add_stereo_burst(buf, int(onset * SR), shard, pan=pan, gain=rng.uniform(0.15, 0.45) * (1.0 - i / 18.0))

    # 3. 冰冷空洞深渊回响（G3 -> G2 滑落 + 寒风）
    f_cold = 196.0 * np.exp(-t * 0.95) + 72.0
    ph_cold = 2.0 * math.pi * np.cumsum(f_cold) / SR
    cold_tone = np.sin(ph_cold) * (1.0 - np.exp(-t / 0.04)) * np.exp(-t * 2.1)
    cold_wind = butter_filter(pink_noise(n, rng), "bandpass", (260, 1250), order=2)
    cold_wind *= (1.0 - np.exp(-t / 0.06)) * np.exp(-t * 2.4)
    buf[:, 0] += cold_tone * 0.34 + cold_wind * 0.26
    buf[:, 1] += cold_tone * 0.34 + butter_filter(pink_noise(n, rng), "bandpass", (280, 1300), order=2) * (1.0 - np.exp(-t / 0.06)) * np.exp(-t * 2.4) * 0.26

    buf = stereo_reverb(buf, rt60=1.6, wet=0.35, damping_hz=3600.0, seed=1052)
    return buf


def gen_sfx_page_turn() -> np.ndarray:
    """羊皮纸与叙事胶卷轻柔翻动。"""
    rng = make_rng(1061)
    dur = 0.26
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))
    # 双段羊皮纸滑动摩擦包络
    env = (
        np.exp(-((t - 0.065) / 0.038) ** 2) * 0.72
        + np.exp(-((t - 0.145) / 0.048) ** 2) * 1.0
    )
    p1 = butter_filter(pink_noise(n, rng), "bandpass", (850, 3400), order=2)
    p2 = butter_filter(pink_noise(n, rng), "bandpass", (920, 3600), order=2)
    # 微小折纸质感
    buf[:, 0] = p1 * env * 0.65
    buf[:, 1] = p2 * env * 0.65
    return buf


def gen_sfx_vital_danger() -> np.ndarray:
    """体格/定神归零双搏动濒危心跳警报（lub-dub 胸腔重搏 + 紧张脉动）。"""
    rng = make_rng(1071)
    dur = 0.95
    n = int(SR * dur)
    buf = np.zeros((n, 2))
    beats = [(0.02, 74.0, 36.0, 1.0), (0.24, 62.0, 32.0, 0.76)]
    for onset, f_hi, f_lo, amp in beats:
        bn = int(SR * 0.24)
        tt = np.arange(bn) / SR
        f = f_lo + (f_hi - f_lo) * np.exp(-tt * 14.0)
        ph = 2.0 * math.pi * np.cumsum(f) / SR
        thump = (np.sin(ph) + 0.35 * np.sin(2.0 * ph)) * (1.0 - np.exp(-tt / 0.01)) * np.exp(-tt * 11.5)
        # 细微紧绷血液冲刷脉冲
        rush = butter_filter(pink_noise(bn, rng), "bandpass", (180, 620), order=2) * np.exp(-tt * 14.0) * 0.22
        add_stereo_burst(buf, int(onset * SR), (thump + rush) * amp, pan=0.0, gain=0.95)
    # 远处微弱警示铜鸣泛音
    t = np.arange(n) / SR
    tension = np.sin(2.0 * math.pi * 220.0 * t) * (1.0 - np.exp(-t / 0.08)) * np.exp(-t * 3.4) * 0.14
    buf[:, 0] += tension
    buf[:, 1] += tension
    buf = stereo_reverb(buf, rt60=0.75, wet=0.22, damping_hz=1200.0, seed=1072)
    return buf


def gen_sfx_bow_twang() -> np.ndarray:
    """5.3 古角弓拉满沉雄弦鸣与十二铁斧金属余振。"""
    rng = make_rng(1081)
    dur = 1.65
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))

    # 1. 拉弓筋弦紧绷滑音 + 沉雄释放（D3 146.83 Hz 强烈初始拉高滑回基音）
    f_str = 146.83 * (1.0 + 0.095 * np.exp(-t * 16.0))
    ph = 2.0 * math.pi * np.cumsum(f_str) / SR
    twang = np.zeros(n)
    for k, amp, dec in [(1, 1.0, 2.2), (2, 0.72, 2.8), (3, 0.45, 3.6), (4, 0.28, 4.8), (5, 0.18, 6.2)]:
        twang += amp * np.sin(k * ph) * np.exp(-t * dec)
    twang *= 1.0 - np.exp(-t / 0.004)
    twang = butter_filter(twang, "lowpass", 2400.0, order=2)
    add_stereo_burst(buf, int(0.015 * SR), twang, pan=-0.12, gain=0.72)

    # 2. 箭矢破风穿林（短暂中高频啸声，自左向右掠过）
    whiz_n = int(SR * 0.28)
    wt = np.arange(whiz_n) / SR
    whiz = butter_filter(pink_noise(whiz_n, rng), "bandpass", (1200, 3800), order=2) * np.sin(math.pi * wt / 0.28) ** 1.5
    pan_sweep = np.linspace(-0.6, 0.65, whiz_n)
    st_idx = int(0.05 * SR)
    buf[st_idx : st_idx + whiz_n, 0] += whiz * np.cos((pan_sweep + 1.0) * 0.25 * math.pi) * 0.32
    buf[st_idx : st_idx + whiz_n, 1] += whiz * np.sin((pan_sweep + 1.0) * 0.25 * math.pi) * 0.32

    # 3. 十二铁斧孔隙掠过后的清越金属泛音余振
    axe_freqs = [(0.16, 880.0, -0.3), (0.20, 1174.66, 0.1), (0.25, 1318.51, 0.35), (0.31, 1760.0, 0.5)]
    for onset, freq, pan in axe_freqs:
        an = int(SR * (dur - onset))
        at = np.arange(an) / SR
        ring = (
            np.sin(2.0 * math.pi * freq * at) * np.exp(-at * 3.1)
            + 0.35 * np.sin(2.0 * math.pi * (freq * 1.504) * at) * np.exp(-at * 4.8)
        ) * (1.0 - np.exp(-at / 0.008))
        add_stereo_burst(buf, int(onset * SR), ring, pan=pan, gain=0.16)

    buf = stereo_reverb(buf, rt60=1.4, wet=0.30, damping_hz=4400.0, seed=1082)
    return buf


def gen_sfx_homecomer_breeze() -> np.ndarray:
    """5.4《归人》UI 卸载：清晨爱琴海风拂晓与温暖五声长音。"""
    rng = make_rng(1091)
    dur = 3.5
    n = int(SR * dur)
    t = np.arange(n) / SR
    buf = np.zeros((n, 2))

    # 1. 温柔拂晓海风渐入渐出
    breeze_env = (1.0 - np.exp(-t / 0.65)) * np.exp(-np.maximum(0.0, t - 1.1) * 1.15)
    breeze_l = butter_filter(pink_noise(n, rng), "bandpass", (240, 1650), order=2)
    breeze_r = butter_filter(pink_noise(n, rng), "bandpass", (260, 1750), order=2)
    buf[:, 0] += breeze_l * breeze_env * 0.34
    buf[:, 1] += breeze_r * breeze_env * 0.34

    # 2. 温暖清澈大调五声晨光和鸣（C4 - E4 - G4 - B4 - D5 - E5）
    chord = [
        (0.12, 261.63, -0.45),
        (0.32, 329.63, 0.35),
        (0.55, 392.00, -0.25),
        (0.80, 523.25, 0.25),
        (1.08, 659.25, 0.0),
    ]
    for onset, freq, pan in chord:
        cn = int(SR * (dur - onset))
        ct = np.arange(cn) / SR
        env = (1.0 - np.exp(-ct / 0.38)) * np.exp(-ct * 0.92)
        tone = (
            np.sin(2.0 * math.pi * freq * ct)
            + 0.24 * np.sin(2.0 * math.pi * (freq * 2.0) * ct) * np.exp(-ct * 1.5)
        ) * env
        add_stereo_burst(buf, int(onset * SR), tone, pan=pan, gain=0.22)

    buf = stereo_reverb(buf, rt60=2.2, wet=0.45, damping_hz=3800.0, seed=1092)
    # 末尾干净淡出至零
    fade_out = int(SR * 0.35)
    buf[-fade_out:] *= np.linspace(1.0, 0.0, fade_out)[:, None]
    return buf


# ============================================================================
# FFmpeg EBU R128 测量、精校准与 MP3 编码管线
# ============================================================================

def measure_ebur128(path: Path) -> tuple[float, float]:
    """调用 ffmpeg ebur128 测量综合响度 (LUFS) 与真峰值 (dBTP)。"""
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
    if not i_matches or not p_matches:
        raise RuntimeError(f"Unable to parse ebur128 output for {path}:\n{stderr}")
    return float(i_matches[-1]), float(p_matches[-1])


def encode_calibrated_mp3(
    stereo: np.ndarray,
    out_mp3: Path,
    target_lufs: float | None,
    max_true_peak_db: float,
    bitrate: str = "128k",
) -> dict[str, float | int | str]:
    """
    先将波形写为临时 24/16-bit WAV，实测 EBU R128 响度与真峰值，
    计算精确线性增益（同时严格约束真峰值 <= max_true_peak_db），再用 libmp3lame 编码，
    最后对产物 MP3 二次实测返回精确指标。
    """
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    # 去直流 & 预归一化至 -3 dBFS 以便稳定测量
    sig = stereo.astype(np.float64)
    sig -= np.mean(sig, axis=0, keepdims=True)
    peak = float(np.max(np.abs(sig)))
    if peak > 1e-9:
        sig = sig * (0.7 / peak)

    with tempfile.TemporaryDirectory(prefix="odyssey-audio-") as tmpdir:
        tmp_wav = Path(tmpdir) / "raw.wav"
        cal_wav = Path(tmpdir) / "cal.wav"
        pcm16 = np.clip(sig * 32767.0, -32767, 32767).astype(np.int16)
        wavfile.write(tmp_wav, SR, pcm16)

        meas_lufs, meas_peak = measure_ebur128(tmp_wav)

        # 计算精确校准增益（受最大真峰值硬约束保护）
        if target_lufs is not None and math.isfinite(meas_lufs) and meas_lufs > -65.0:
            desired_gain_db = target_lufs - meas_lufs
        else:
            desired_gain_db = max_true_peak_db - meas_peak

        max_allowed_gain_db = max_true_peak_db - meas_peak
        applied_gain_db = min(desired_gain_db, max_allowed_gain_db)

        cal = sig * (10.0 ** (applied_gain_db / 20.0))
        cal = soft_limit(cal, ceiling_db=max_true_peak_db)
        pcm16_cal = np.clip(cal * 32767.0, -32767, 32767).astype(np.int16)
        wavfile.write(cal_wav, SR, pcm16_cal)

        # 编码高品质立体声 MP3（Safari WebKit + Chromium + itch.io 100% 原生 decodeAudioData 兼容）
        subprocess.run(
            [
                FFMPEG_BIN,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(cal_wav),
                "-ar",
                str(SR),
                "-ac",
                "2",
                "-codec:a",
                "libmp3lame",
                "-b:a",
                bitrate,
                "-write_xing",
                "1",
                str(out_mp3),
            ],
            check=True,
        )

        # 对最终 MP3 复测；若真峰值因 MP3 有损编码微超限则回调重编一次
        final_lufs, final_peak = measure_ebur128(out_mp3)
        if final_peak > max_true_peak_db + 0.15 or (
            target_lufs is not None and abs(final_lufs - target_lufs) > 0.65
        ):
            fix_db = 0.0
            if target_lufs is not None and math.isfinite(final_lufs) and final_lufs > -65.0:
                fix_db = target_lufs - final_lufs
            peak_cap_db = (max_true_peak_db - 0.25) - final_peak
            fix_db = min(fix_db, peak_cap_db)
            cal2 = cal * (10.0 ** (fix_db / 20.0))
            cal2 = soft_limit(cal2, ceiling_db=max_true_peak_db - 0.2)
            wavfile.write(cal_wav, SR, np.clip(cal2 * 32767.0, -32767, 32767).astype(np.int16))
            subprocess.run(
                [
                    FFMPEG_BIN,
                    "-y",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-i",
                    str(cal_wav),
                    "-ar",
                    str(SR),
                    "-ac",
                    "2",
                    "-codec:a",
                    "libmp3lame",
                    "-b:a",
                    bitrate,
                    "-write_xing",
                    "1",
                    str(out_mp3),
                ],
                check=True,
            )
            final_lufs, final_peak = measure_ebur128(out_mp3)

    duration_sec = round(stereo.shape[0] / SR, 2)
    return {
        "file": str(out_mp3.relative_to(ROOT)),
        "duration_sec": duration_sec,
        "bytes": out_mp3.stat().st_size,
        "lufs": round(final_lufs, 2),
        "true_peak_dbtp": round(final_peak, 2),
    }


def main() -> None:
    if not Path(FFMPEG_BIN).exists():
        raise SystemExit(f"ffmpeg not found at {FFMPEG_BIN}")

    AMBIENCE_DIR.mkdir(parents=True, exist_ok=True)
    SFX_DIR.mkdir(parents=True, exist_ok=True)

    ambience_specs: list[tuple[str, Callable[[], np.ndarray], float, float]] = [
        ("amb_horse_creak", gen_amb_horse_creak, -24.0, -2.5),
        ("amb_cave_fire", gen_amb_cave_fire, -24.0, -2.5),
        ("amb_storm_sea", gen_amb_storm_sea, -24.0, -2.5),
        ("amb_circe_hearth", gen_amb_circe_hearth, -24.0, -2.5),
        ("amb_underworld_wind", gen_amb_underworld_wind, -24.0, -2.5),
        ("amb_siren_sea", gen_amb_siren_sea, -24.0, -2.5),
        ("amb_ithaca_dawn", gen_amb_ithaca_dawn, -24.0, -2.5),
    ]

    sfx_specs: list[tuple[str, Callable[[], np.ndarray], float | None, float]] = [
        ("dice_clatter", gen_sfx_dice_clatter, -21.0, -2.2),
        ("dice_crit_success", gen_sfx_dice_crit_success, -20.0, -2.2),
        ("dice_success", gen_sfx_dice_success, -21.0, -2.2),
        ("dice_fail", gen_sfx_dice_fail, -21.0, -2.2),
        ("dice_crit_fail", gen_sfx_dice_crit_fail, -19.5, -2.2),
        ("dice_shatter", gen_sfx_dice_shatter, -19.0, -2.0),
        ("page_turn", gen_sfx_page_turn, -25.0, -11.5),
        ("vital_danger", gen_sfx_vital_danger, -19.0, -2.0),
        ("bow_twang", gen_sfx_bow_twang, -19.5, -2.0),
        ("homecomer_breeze", gen_sfx_homecomer_breeze, -23.0, -2.5),
    ]

    results: list[dict[str, float | int | str]] = []
    print(f"Generating 7 seamless ambience loops + 10 stereo SFX into {AUDIO_DIR} ...")

    for name, fn, target_lufs, peak_cap in ambience_specs:
        wav_data = fn()
        info = encode_calibrated_mp3(
            wav_data,
            AMBIENCE_DIR / f"{name}.mp3",
            target_lufs=target_lufs,
            max_true_peak_db=peak_cap,
            bitrate="128k",
        )
        results.append({"category": "ambience", "id": name, **info})
        print(
            f"  [AMB] {name:<22} {info['duration_sec']:>5.2f}s | "
            f"{info['bytes'] / 1024:>6.1f} KB | I={info['lufs']:>6.2f} LUFS | TP={info['true_peak_dbtp']:>6.2f} dBTP"
        )

    for name, fn, target_lufs, peak_cap in sfx_specs:
        wav_data = fn()
        info = encode_calibrated_mp3(
            wav_data,
            SFX_DIR / f"{name}.mp3",
            target_lufs=target_lufs,
            max_true_peak_db=peak_cap,
            bitrate="128k",
        )
        results.append({"category": "sfx", "id": name, **info})
        print(
            f"  [SFX] {name:<22} {info['duration_sec']:>5.2f}s | "
            f"{info['bytes'] / 1024:>6.1f} KB | I={info['lufs']:>6.2f} LUFS | TP={info['true_peak_dbtp']:>6.2f} dBTP"
        )

    total_bytes = sum(int(r["bytes"]) for r in results)
    print(
        f"\nDone: {len(results)} files generated, total size = {total_bytes / (1024 * 1024):.2f} MB ({total_bytes:,} bytes)."
    )

    if os.environ.get("ODYSSEY_AUDIO_JSON_OUT"):
        Path(os.environ["ODYSSEY_AUDIO_JSON_OUT"]).write_text(
            json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8"
        )


if __name__ == "__main__":
    main()
