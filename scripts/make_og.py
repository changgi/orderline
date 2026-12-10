#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Declarline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 241, 234)
CARD = (251, 250, 244)
INK = (23, 25, 26)
DEEP = (54, 59, 44)
DEEP2 = (91, 97, 71)
MUT = (75, 79, 79)
FAINT = (92, 97, 97)
RULE = (210, 209, 200)
SIGNAL = (164, 68, 31)
SIGNAL_SOFT = (247, 228, 218)

NAME = "Orderline"
SUB = "인사 발령대장 점검"
HEAD_1 = "한 줄의 발령,"
HEAD_2 = "여섯 달의 시보"
CHIPS = [("12", "표본 인원"), ("8", "판정 신호"), ("22", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Orderline">\n'
    '<rect width="64" height="64" rx="13" fill="#33413a"/>\n'
    '<rect x="15" y="14" width="34" height="10" rx="2" fill="none" stroke="#e2e9e3" stroke-width="3"/>\n'
    '<rect x="15" y="28" width="34" height="10" rx="2" fill="none" stroke="#e2e9e3" stroke-width="3"/>\n'
    '<rect x="15" y="42" width="34" height="8" rx="2" fill="#9d3a24"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(236, 234, 227))
    d.ellipse([-260, -260, 520, 300], fill=(234, 233, 227))
    d.ellipse([840, -180, 1480, 320], fill=(246, 233, 227))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((83, 77), "OL", font=sans(24), fill=(230, 231, 216))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "one line, one person", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(72), fill=INK)
    d.text((74, 272), HEAD_2, font=serif(84), fill=DEEP)

    body = "시보 1년·6개월 · 휴직 산입 제외 · 정규임용 · 인계와 보존"
    d.text((78, 406), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 270

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(216, 180, 168), width=1)
    d.text((W - 300, 462), "표본 77.0 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 17건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/orderline", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        w = max(2, size // 16)
        di.polygon(
            [(size * 0.5, size * 0.16), (size * 0.78, size * 0.26), (size * 0.78, size * 0.50),
             (size * 0.50, size * 0.82), (size * 0.22, size * 0.50), (size * 0.22, size * 0.26)],
            outline=(230, 231, 216, 255), width=w,
        )
        cell = size * 0.11
        for cx, cy, col in ((0.39, 0.42, (230, 231, 216, 255)), (0.52, 0.42, SIGNAL + (255,)),
                            (0.39, 0.55, SIGNAL + (255,)), (0.52, 0.55, (230, 231, 216, 255))):
            di.rounded_rectangle([size * cx, size * cy, size * cx + cell, size * cy + cell], radius=max(1, size // 40), fill=col)
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
