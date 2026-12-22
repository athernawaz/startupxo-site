"""Make the static brand files in static/ (favicons, default share image).
Run once when the logo changes: python3 -I make_assets.py
build2.py copies everything in static/ into the site root. Fonts: fonts/ (Space Grotesk and DM Sans, SIL Open Font License)."""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "static")
os.makedirs(OUT, exist_ok=True)
BLUE, INK, PAPER, MUTED = "#1B42E0", "#0E1117", "#FAFAFB", "#475467"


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


SVG = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1B42E0"/>'
       '<path d="M11 23 29 43M29 23 11 43" stroke="#fff" stroke-width="7" fill="none"/>'
       '<circle cx="43" cy="33" r="9" stroke="#fff" stroke-width="7" fill="none"/></svg>\n')
open(os.path.join(OUT, "favicon.svg"), "w").write(SVG)


def icon(size):
    n = 1024
    s = n / 64
    im = Image.new("RGB", (n, n), BLUE)
    d = ImageDraw.Draw(im)
    for a, b in (((11, 23), (29, 43)), ((29, 23), (11, 43))):
        d.line([(a[0] * s, a[1] * s), (b[0] * s, b[1] * s)], fill="white", width=round(7 * s))
    r = 12.5
    d.ellipse([(43 - r) * s, (33 - r) * s, (43 + r) * s, (33 + r) * s], outline="white", width=round(7 * s))
    return im.resize((size, size), Image.LANCZOS)


icon(180).save(os.path.join(OUT, "apple-touch-icon.png"))
icon(512).save(os.path.join(OUT, "icon-512.png"))
icon(256).save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

# 1200x630 default share image for pages without their own photo
W, H = 1200, 630
im = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(im)
x = tight(d, (72, 112), "startup", font("SpaceGrotesk", 52, 400), INK, -.05)
x = tight(d, (x + 6, 112), "xo", font("SpaceGrotesk", 52, 700), INK, -.05)
tight(d, (x, 112), ".", font("SpaceGrotesk", 52, 700), BLUE, 0)
big = font("SpaceGrotesk", 84, 500)
for y, t, c in ((224, "AI agents that", INK), (308, "do real work.", INK), (392, "Your people", BLUE), (476, "stay in control.", BLUE)):
    tight(d, (68, y), t, big, c, -.055)
disc = Image.new("L", (880, 880), 0)
ImageDraw.Draw(disc).ellipse([0, 0, 879, 879], fill=255)
im.paste(BLUE, (916, 64), disc.resize((220, 220), Image.LANCZOS))
arrow = Image.new("L", (880, 880), 0)
ad = ImageDraw.Draw(arrow)
for pts in ([(300, 580), (570, 310)], [(320, 300), (580, 300), (580, 560)]):
    ad.line(pts, fill=255, width=38, joint="curve")
im.paste("white", (916, 64), arrow.resize((220, 220), Image.LANCZOS))
d.line([(72, 524), (1128, 524)], fill="#E4E7EC", width=2)
d.text((72, 578), "AI agents, AI-ready data and sovereign cloud for Nordic companies", font=font("DMSans", 31, 400), fill=MUTED, anchor="ls")
im.save(os.path.join(OUT, "og-default.png"), optimize=True)
print("ok", sorted(os.listdir(OUT)))
