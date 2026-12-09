#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Headroom 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Headroom">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="15" y="40" width="9" height="12" rx="2" fill="#f6f3e9"/>\n'
    '<rect x="27.5" y="32" width="9" height="20" rx="2" fill="#f6f3e9"/>\n'
    '<rect x="40" y="22" width="9" height="30" rx="2" fill="#a13f26"/>\n'
    '<path d="M13 30h38" stroke="#f6f3e9" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([15 * s, 40 * s, 24 * s, 52 * s], radius=max(1, int(2 * s)), fill=(246, 243, 233))
        d.rounded_rectangle([27.5 * s, 32 * s, 36.5 * s, 52 * s], radius=max(1, int(2 * s)), fill=(246, 243, 233))
        d.rounded_rectangle([40 * s, 22 * s, 49 * s, 52 * s], radius=max(1, int(2 * s)), fill=SIGNAL)
        d.line([(13 * s, 30 * s), (51 * s, 30 * s)], fill=(246, 243, 233), width=max(1, int(2.6 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rectangle([77, 82, 85, 96], fill=(246, 243, 233))
    d.rectangle([89, 75, 97, 96], fill=(246, 243, 233))
    d.rectangle([101, 68, 109, 96], fill=SIGNAL)
    d.line([(75, 72), (111, 72)], fill=(246, 243, 233), width=2)
    d.text((136, 50), "Headroom", font=serif_b(40), fill=INK)
    d.text((138, 106), "디지털 보존 용량 판정 · preservation capacity", font=sans(17), fill=MUT)

    d.text((64, 168), "5년 뒤, 이 저장소는", font=serif_b(50), fill=INK)
    d.text((64, 234), "버티는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "5년 필요량·복제 3-2-1·매체 수명·이전·검증을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 견주어, 먼저 차는 컬렉션을 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 디지털 아카이브 2026", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=AMBER)
    d.text((866, 196), "66.7", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.80, "bad"), (2, 0.73, "mid"), (3, 0.88, "ok"), (4, 0.73, "mid"),
            (5, 0.52, "bad"), (6, 0.70, "mid"), (7, 0.44, "bad"), (8, 0.53, "bad")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 14], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 14], radius=4, fill=col)
        y += 24
    d.text((770, 474), "컬렉션 8 · 현재 532 TB · 첫 포화 2027", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/headroom · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
