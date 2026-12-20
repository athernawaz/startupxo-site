"""Make the static brand files in static/ (favicons, default share image).
Run once when the logo changes: python3 -I make_assets.py
build2.py copies everything in static/ into the site root."""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "static")
os.makedirs(OUT, exist_ok=True)
DARK, ORANGE, CREAM = "#140E0B", "#FF6A1A", "#FBF1E8"
BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
REG = "/usr/share/fonts/opentype/inter/Inter-Regular.otf"

SVG = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#140E0B"/>'
       '<path d="M31 14H12v36h19M33 14h19v36H33" fill="none" stroke="#FF6A1A" stroke-width="3"/>'
       '<text x="32" y="41" font-family="Arial,sans-serif" font-weight="700" font-size="22" fill="#FBF1E8" text-anchor="middle">xo</text></svg>\n')
open(os.path.join(OUT, "favicon.svg"), "w").write(SVG)


def icon(size):
    s = size / 64
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=12 * s, fill=DARK)
    w = max(1, round(3 * s))
    for pts in ([(31, 14), (12, 14), (12, 50), (31, 50)], [(33, 14), (52, 14), (52, 50), (33, 50)]):
        d.line([(x * s, y * s) for x, y in pts], fill=ORANGE, width=w, joint="curve")
    f = ImageFont.truetype(BOLD, round(22 * s))
    d.text((32 * s, 41 * s), "xo", font=f, fill=CREAM, anchor="ms")
    return im


icon(180).convert("RGB").save(os.path.join(OUT, "apple-touch-icon.png"))
icon(512).save(os.path.join(OUT, "icon-512.png"))
icon(256).save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

# 1200x630 default share image for pages without their own photo
W, H = 1200, 630
im = Image.new("RGB", (W, H), DARK)
d = ImageDraw.Draw(im)
im.paste(icon(140), (90, 90), icon(140))
d.text((90, 330), "startup", font=ImageFont.truetype(BOLD, 96), fill=CREAM)
x = 90 + d.textlength("startup", font=ImageFont.truetype(BOLD, 96))
d.text((x, 330), "xo", font=ImageFont.truetype(BOLD, 96), fill=ORANGE)
d.text((90, 460), "AI agents, AI-ready data and sovereign cloud", font=ImageFont.truetype(REG, 40), fill=CREAM)
d.text((90, 512), "for Danish and Nordic companies", font=ImageFont.truetype(REG, 40), fill=CREAM)
d.rectangle([0, H - 12, W, H], fill=ORANGE)
im.save(os.path.join(OUT, "og-default.png"), optimize=True)
print("ok", sorted(os.listdir(OUT)))
