"""로고·파비콘 — 초록 바탕에 흰 세리프 B 와 잎 두 장(사용자가 준 로고와 비슷하게, 2026-11-30).
  python -I scripts/make_logo.py  →  public/brand/mark.png(256) · app/icon.png(192) · app/apple-icon.png(180)"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

R = Path(__file__).resolve().parent.parent
GREEN = (30, 168, 76)
S = 1024


def leaf(w, h, angle):
    """끝이 뾰족한 잎: 원 두 개가 겹친 부분"""
    im = Image.new('L', (w, w), 0)
    r = (w * w / 4 + h * h / 4) / h          # 현 길이 w, 두께 h 가 되는 원 반지름
    a = Image.new('L', (w, w), 0); ImageDraw.Draw(a).ellipse([w / 2 - r, w / 2 + h / 2 - 2 * r, w / 2 + r, w / 2 + h / 2], fill=255)
    b = Image.new('L', (w, w), 0); ImageDraw.Draw(b).ellipse([w / 2 - r, w / 2 - h / 2, w / 2 + r, w / 2 - h / 2 + 2 * r], fill=255)
    return ImageChops.multiply(a, b).rotate(angle, resample=Image.BICUBIC)


img = Image.new('RGB', (S, S), GREEN)
d = ImageDraw.Draw(img)
f = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 640)
x0, y0, x1, y1 = d.textbbox((0, 0), 'B', font=f)
bx, by = (S - (x1 - x0)) / 2 - x0 + 10, (S - (y1 - y0)) / 2 - y0 + 80
d.text((bx, by), 'B', font=f, fill='white')
top = by + y0                                   # B 윗변
stem = bx + x0 + 70                             # 세로 기둥 근처
import math
P = (stem + 20, top + 24)                       # 잎 두 장이 만나는 밑동(기둥 위)
for w, h, ang, side in [(270, 128, -32, 'L'), (215, 104, 52, 'R')]:   # 왼쪽 큰 잎, 오른쪽 작은 잎 — 둘 다 위로 뻗음
    m = leaf(w, h, ang); c, s = math.cos(math.radians(abs(ang))), math.sin(math.radians(abs(ang)))
    ox = P[0] - (w / 2 + w / 2 * c) if side == 'L' else P[0] - (w / 2 - w / 2 * c)
    img.paste('white', (int(ox), int(P[1] - (w / 2 + w / 2 * s))), m)

(R / 'public/brand').mkdir(parents=True, exist_ok=True)
for path, size in [('public/brand/mark.png', 256), ('app/icon.png', 192), ('app/apple-icon.png', 180)]:
    img.resize((size, size), Image.LANCZOS).save(R / path, optimize=True)
    print(path, (R / path).stat().st_size)
