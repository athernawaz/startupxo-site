"""Make the static brand files in static/ (favicons, default share image).
Run once when the logo changes: python3 -I make_assets.py
build2.py copies everything in static/ into the site root. Fonts: fonts/ (Schibsted Grotesk and DM Sans, SIL Open Font License)."""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "static")
os.makedirs(OUT, exist_ok=True)
BLUE, INK, PAPER, MUTED, CYAN = "#1B42E0", "#0E1117", "#FAFAFB", "#475467", "#00D2FF"


def font(name, size, weight):
    f = ImageFont.truetype(os.path.join(HERE, "fonts", name + ".ttf"), size)
    axes = f.get_variation_axes()
    f.set_variation_by_axes([weight if a["maximum"] >= 700 else max(a["minimum"], min(a["maximum"], size)) for a in axes])
    return f


def tight(d, xy, text, f, fill, track):
    """Draw text with letter spacing (track in em); returns the x where it ends."""
    x, y = xy
    for i, c in enumerate(text):
        d.text((x, y), c, font=f, fill=fill, anchor="ls")
        x += f.getlength(text[i:i + 2]) - f.getlength(text[i + 1:i + 2]) + track * f.size
    return x


# The mark: an X whose upper right arm is an O. The cyan ring is the person in charge. Same shape as MARK in build2.py.
SVG = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1B42E0"/>'
       '<path d="M10 10 54 54M10 54 32 32" stroke="#fff" stroke-width="9" fill="none"/>'
       '<circle cx="45.7" cy="18.3" r="8.25" stroke="#00D2FF" stroke-width="6.5" fill="none"/></svg>\n')
open(os.path.join(OUT, "favicon.svg"), "w").write(SVG)


def icon(size, scale=1.0):
    """The mark on a cobalt square. scale < 1 adds air around it, for icons that get their corners rounded."""
    n = 2048
    s = n / 64
    def P(x, y): return ((32 + (x - 32) * scale) * s, (32 + (y - 32) * scale) * s)
    im = Image.new("RGB", (n, n), BLUE)
    d = ImageDraw.Draw(im)
    h = 4.5 / 2 ** .5
    d.polygon([P(10 + h, 10 - h), P(54 + h, 54 - h), P(54 - h, 54 + h), P(10 - h, 10 + h)], fill="white")
    d.polygon([P(10 - h, 54 - h), P(32 - h, 32 - h), P(32 + h, 32 + h), P(10 + h, 54 + h)], fill="white")
    for r, c in ((11.5, CYAN), (5, BLUE)):
        d.ellipse([P(45.7 - r, 18.3 - r), P(45.7 + r, 18.3 + r)], fill=c)
    return im.resize((size, size), Image.LANCZOS)


icon(180, .8).save(os.path.join(OUT, "apple-touch-icon.png"))
icon(512, .8).save(os.path.join(OUT, "icon-512.png"))
icon(256).save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

# 1200x630 default share image for pages without their own photo
W, H = 1200, 630
im = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(im)
im.paste(icon(60), (72, 66))
x = tight(d, (150, 112), "startup", font("SchibstedGrotesk", 52, 400), INK, -.035)
tight(d, (x + 3, 112), "xo", font("SchibstedGrotesk", 52, 700), INK, -.035)
big = font("SchibstedGrotesk", 84, 500)
for y, t, c in ((224, "AI agents that", INK), (308, "do real work.", INK), (392, "Your people", BLUE), (476, "stay in control.", BLUE)):
    tight(d, (68, y), t, big, c, -.04)
im.paste(icon(250, .8), (878, 66))
d.line([(72, 524), (1128, 524)], fill="#E4E7EC", width=2)
d.text((72, 578), "AI agents, AI-ready data and sovereign cloud for Nordic companies", font=font("DMSans", 31, 400), fill=MUTED, anchor="ls")
im.save(os.path.join(OUT, "og-default.png"), optimize=True)
print("ok", sorted(os.listdir(OUT)))
