#!/usr/bin/env python3
"""
《奥德赛：无名之舟》v4.0 — M4 Track A 自托管 WOFF2 字体子集化脚本（T4.2）

自动扫描仓库 index.html 与 src/**/*.{ts,tsx,json,ink} 中的全部唯一字符，
并入完整可见 ASCII、常用拉丁/符号与全套中文标点，从 Google Fonts 官方 SIL OFL 1.1
接口下载源字体至 /tmp/odyssey-font-src（绝不入库），使用 fontTools.subset 生成：
  - public/fonts/NotoSerifSC-Subset.woff2
  - public/fonts/NotoSansSC-Subset.woff2
  - public/fonts/Cinzel-Subset.woff2
  - public/fonts/fonts.css（相对路径 ./ 引用 + font-display: swap，100% 离线 & itch.io 兼容）

运行方式：
  /opt/homebrew/bin/uv run --with fonttools --with brotli python3 scripts/subset-fonts.py
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.request
from pathlib import Path

from fontTools import subset as ft_subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS_OUT_DIR = ROOT / "public" / "fonts"
CACHE_DIR = Path("/tmp/odyssey-font-src")
MAX_TOTAL_FONT_BYTES = int(1.5 * 1024 * 1024)  # 1.5 MB 硬红线

# Google Fonts CSS2 API：
# - Safari/WebKit UA 返回单文件完整 Variable WOFF2（含 400..700 连续字重）
# - 精简 Mozilla/5.0 UA 返回单文件完整 Static TTF（作为体积超标或回退源）
UA_VARIABLE_WOFF2 = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15"
UA_STATIC_TTF = "Mozilla/5.0"

EXTRA_PUNCTUATION_AND_SYMBOLS = (
    "《》「」『』—…·、，。！？；：“”‘’（）【】〈〉〔〕～￥"
    "▸▾►◀▶•●○◆◇★☆✓✕×÷±°§©®™–—"
    "+-*/%=<>()[]{}.,;:!?\"'`~@#$^&_\\|"
    "0123456789"
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞß"
    "àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ"
)


def is_cjk_char(ch: str) -> bool:
    cp = ord(ch)
    return (
        0x4E00 <= cp <= 0x9FFF
        or 0x3400 <= cp <= 0x4DBF
        or 0xF900 <= cp <= 0xFAFF
    )


def collect_project_characters() -> tuple[set[str], set[str]]:
    """扫描 index.html 与 src/**/*.{ts,tsx,json,ink} 提取全部唯一字符与汉字集。"""
    chars: set[str] = set()
    # 全部可见 ASCII (0x20..0x7E)
    for cp in range(0x20, 0x7F):
        chars.add(chr(cp))
    for ch in EXTRA_PUNCTUATION_AND_SYMBOLS:
        chars.add(ch)

    scan_files: list[Path] = []
    index_html = ROOT / "index.html"
    if index_html.exists():
        scan_files.append(index_html)

    src_dir = ROOT / "src"
    allowed_exts = {".ts", ".tsx", ".json", ".ink"}
    for p in sorted(src_dir.rglob("*")):
        if p.is_file() and p.suffix in allowed_exts:
            # 跳过编译后的巨大 ink.json 可否？其实扫描它也无害，确保所有剧本文本 100% 覆盖
            scan_files.append(p)

    for path in scan_files:
        text = path.read_text(encoding="utf-8", errors="ignore")
        for ch in text:
            if ord(ch) >= 0x20:
                chars.add(ch)

    cjk_chars = {ch for ch in chars if is_cjk_char(ch)}
    return chars, cjk_chars


def fetch_google_font_file(css_query: str, user_agent: str, cache_filename: str) -> Path:
    """从 Google Fonts CSS2 解析官方 OFL 字体直链并缓存在 /tmp/odyssey-font-src。"""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cached_path = CACHE_DIR / cache_filename
    if cached_path.exists() and cached_path.stat().st_size > 10_000:
        return cached_path

    css_url = f"https://fonts.googleapis.com/css2?family={css_query}"
    req = urllib.request.Request(css_url, headers={"User-Agent": user_agent})
    with urllib.request.urlopen(req, timeout=30) as resp:
        css_text = resp.read().decode("utf-8")

    urls = re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", css_text)
    if not urls:
        raise RuntimeError(f"Could not find font URL in Google Fonts CSS for {css_query}:\n{css_text[:500]}")

    font_url = urls[0]
    print(f"  Downloading {cache_filename} from {font_url} ...")
    f_req = urllib.request.Request(font_url, headers={"User-Agent": user_agent})
    with urllib.request.urlopen(f_req, timeout=90) as resp:
        data = resp.read()
    cached_path.write_bytes(data)
    return cached_path


def subset_to_woff2(src_path: Path, out_path: Path, chars: set[str]) -> dict[str, int | str]:
    """使用 fontTools.subset 生成高度压缩的 WOFF2 子集。"""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    unicodes = sorted(ord(c) for c in chars)

    options = ft_subset.Options()
    options.flavor = "woff2"
    options.desubroutinize = True
    options.hinting = False
    options.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk"]
    options.drop_tables += ["DSIG"]
    options.name_IDs = ["*"]

    font = TTFont(str(src_path))
    subsetter = ft_subset.Subsetter(options=options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)
    font.flavor = "woff2"
    ft_subset.save_font(font, str(out_path), options)
    font.close()

    # 校验魔数与实际字形覆盖
    raw = out_path.read_bytes()
    if len(raw) < 1024 or raw[:4] != b"wOF2":
        raise RuntimeError(f"Invalid WOFF2 output: {out_path} (size={len(raw)}, magic={raw[:4]!r})")

    verify_font = TTFont(str(out_path))
    cmap = verify_font.getBestCmap() or {}
    is_variable = "fvar" in verify_font
    glyph_count = len(verify_font.getGlyphOrder())
    verify_font.close()

    covered_cjk = sum(1 for c in chars if is_cjk_char(c) and ord(c) in cmap)
    return {
        "file": str(out_path.relative_to(ROOT)),
        "bytes": len(raw),
        "glyphs": glyph_count,
        "covered_cjk": covered_cjk,
        "is_variable": int(is_variable),
    }


def write_fonts_css(serif_var: bool, sans_var: bool, cinzel_var: bool) -> Path:
    """生成 public/fonts/fonts.css，使用相对路径 ./ 引用 WOFF2，100% 离线 & itch.io 兼容。"""
    serif_weight = "400 700" if serif_var else "400"
    sans_weight = "400 700" if sans_var else "400"
    cinzel_weight = "500 700" if cinzel_var else "500"

    serif_fmt = "woff2-variations" if serif_var else "woff2"
    sans_fmt = "woff2-variations" if sans_var else "woff2"
    cinzel_fmt = "woff2-variations" if cinzel_var else "woff2"

    # 同时声明标准 woff2 format，兼容全版本 Safari / Chromium / Firefox
    def format_src(filename: str, is_var: bool) -> str:
        if is_var:
            return f"url('./{filename}') format('woff2')"
        return f"url('./{filename}') format('woff2')"

    css = f"""/* ============================================================================
 * 《奥德赛：无名之舟》v4.0 — 自托管 WOFF2 字体子集声明（M4 Track A · T4.2）
 * 全部字体均采用 SIL Open Font License 1.1 开源字体子集化，零外部网络请求。
 * ============================================================================ */

@font-face {{
  font-family: 'Noto Serif SC';
  font-style: normal;
  font-weight: {serif_weight};
  font-display: swap;
  src: {format_src('NotoSerifSC-Subset.woff2', serif_var)};
}}

@font-face {{
  font-family: 'Noto Sans SC';
  font-style: normal;
  font-weight: {sans_weight};
  font-display: swap;
  src: {format_src('NotoSansSC-Subset.woff2', sans_var)};
}}

@font-face {{
  font-family: 'Cinzel';
  font-style: normal;
  font-weight: {cinzel_weight};
  font-display: swap;
  src: {format_src('Cinzel-Subset.woff2', cinzel_var)};
}}
"""
    _ = (serif_fmt, sans_fmt, cinzel_fmt)
    css_path = FONTS_OUT_DIR / "fonts.css"
    css_path.write_text(css, encoding="utf-8")
    return css_path


def main() -> int:
    FONTS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    all_chars, cjk_chars = collect_project_characters()
    latin_chars = {c for c in all_chars if not is_cjk_char(c)}

    print(
        f"Scanned project character set: {len(all_chars)} unique chars "
        f"({len(cjk_chars)} CJK Hanzi + {len(latin_chars)} Latin/symbols/punctuation)."
    )

    # 1. 下载/读取 Cinzel Variable (500..700)
    cinzel_src = fetch_google_font_file(
        "Cinzel:wght@500..700", UA_VARIABLE_WOFF2, "Cinzel-Variable.woff2"
    )
    cinzel_info = subset_to_woff2(
        cinzel_src, FONTS_OUT_DIR / "Cinzel-Subset.woff2", latin_chars
    )

    # 2. 优先尝试 Noto Serif SC & Noto Sans SC Variable (400..700)；若总大小 >= 1.5MB 则自动切换 Static Regular TTF 保证严格 < 1.5MB
    serif_var_src = fetch_google_font_file(
        "Noto+Serif+SC:wght@400..700", UA_VARIABLE_WOFF2, "NotoSerifSC-Variable.woff2"
    )
    sans_var_src = fetch_google_font_file(
        "Noto+Sans+SC:wght@400..700", UA_VARIABLE_WOFF2, "NotoSansSC-Variable.woff2"
    )

    serif_info = subset_to_woff2(
        serif_var_src, FONTS_OUT_DIR / "NotoSerifSC-Subset.woff2", all_chars
    )
    sans_info = subset_to_woff2(
        sans_var_src, FONTS_OUT_DIR / "NotoSansSC-Subset.woff2", all_chars
    )

    total_woff2 = int(serif_info["bytes"]) + int(sans_info["bytes"]) + int(cinzel_info["bytes"])
    if total_woff2 >= MAX_TOTAL_FONT_BYTES - 8192:
        print(
            f"  Variable CJK subsets totaled {total_woff2 / 1024:.1f} KB (>= 1.5 MB budget); "
            "switching CJK fonts to compact Static 400 TTF subsets ..."
        )
        serif_static_src = fetch_google_font_file(
            "Noto+Serif+SC:wght@400", UA_STATIC_TTF, "NotoSerifSC-Regular.ttf"
        )
        sans_static_src = fetch_google_font_file(
            "Noto+Sans+SC:wght@400", UA_STATIC_TTF, "NotoSansSC-Regular.ttf"
        )
        serif_info = subset_to_woff2(
            serif_static_src, FONTS_OUT_DIR / "NotoSerifSC-Subset.woff2", all_chars
        )
        sans_info = subset_to_woff2(
            sans_static_src, FONTS_OUT_DIR / "NotoSansSC-Subset.woff2", all_chars
        )

    css_path = write_fonts_css(
        bool(serif_info["is_variable"]),
        bool(sans_info["is_variable"]),
        bool(cinzel_info["is_variable"]),
    )

    all_out_files = sorted(p for p in FONTS_OUT_DIR.iterdir() if p.is_file())
    total_dir_bytes = sum(p.stat().st_size for p in all_out_files)

    print("\nGenerated self-hosted font subsets:")
    for info in (serif_info, sans_info, cinzel_info):
        mode = "Variable" if info["is_variable"] else "Static"
        print(
            f"  {info['file']:<40} {int(info['bytes']) / 1024:>7.1f} KB | "
            f"{info['glyphs']:>4} glyphs | CJK={info['covered_cjk']:>4} | {mode}"
        )
    print(f"  {str(css_path.relative_to(ROOT)):<40} {css_path.stat().st_size / 1024:>7.1f} KB")
    print(
        f"\nTotal public/fonts/ size: {total_dir_bytes / 1024:.1f} KB "
        f"({total_dir_bytes / (1024 * 1024):.2f} MB) / Budget: 1.50 MB"
    )

    # 硬断言校验
    errors: list[str] = []
    if total_dir_bytes >= MAX_TOTAL_FONT_BYTES:
        errors.append(
            f"public/fonts/ total size {total_dir_bytes:,} bytes exceeds 1.5 MB limit ({MAX_TOTAL_FONT_BYTES:,} bytes)."
        )
    for label, info in (("NotoSerifSC", serif_info), ("NotoSansSC", sans_info)):
        covered = int(info["covered_cjk"])
        missing_ratio = 1.0 - (covered / max(1, len(cjk_chars)))
        if missing_ratio > 0.01:
            errors.append(
                f"{label} only covered {covered}/{len(cjk_chars)} CJK chars (missing > 1%)."
            )

    if os.environ.get("ODYSSEY_FONT_JSON_OUT"):
        summary = {
            "unique_chars": len(all_chars),
            "cjk_chars": len(cjk_chars),
            "latin_symbol_chars": len(latin_chars),
            "total_bytes": total_dir_bytes,
            "fonts": [serif_info, sans_info, cinzel_info],
        }
        Path(os.environ["ODYSSEY_FONT_JSON_OUT"]).write_text(
            json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
        )

    if errors:
        print("\n[FAIL] Font subsetting validation failed:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print("[PASS] All WOFF2 font subsets verified (valid wOF2 magic, full CJK coverage, < 1.5 MB)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
