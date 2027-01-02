"""Make the logo files in assets/ from the brand fonts. Run only when the logo changes:
pip install fonttools uharfbuzz, then python3 -I .claude/skills/startupxo-brand/scripts/make_logo_files.py
The mark is the same shape as MARK in build2.py and SVG in make_assets.py. Spacing is the same as .logo in style.css.
The PNG files are these SVG files saved from a browser with a transparent background."""
import io, os
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets")
FONT = os.path.join(HERE, "..", "..", "..", "..", "fonts", "SchibstedGrotesk.ttf")
COBALT, WHITE, CYAN, INK, LIGHT = "#1B42E0", "#FFFFFF", "#00D2FF", "#0E1117", "#F8FAFC"
EM, TRACK = 100, -.045                       # units per em in the drawing; letter spacing in em
SIZE, GAP, XO_GAP = 1.1 * EM, .34 * EM, .04 * EM

X = '<path d="M10 10 54 54M10 54 32 32" stroke="{}" stroke-width="9" fill="none"/>'
O = '<circle cx="45.7" cy="18.3" r="8.25" stroke="{}" stroke-width="6.5" fill="none"/>'


def mark(one=None):
    if not one:
        return f'<rect width="64" height="64" fill="{COBALT}"/>' + X.format(WHITE) + O.format(CYAN)
    return ('<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff"/>'
            + X.format("#000") + O.format("#000") + f'</mask><rect width="64" height="64" fill="{one}" mask="url(#m)"/>')


def word(text, weight, x, base):
    f = instantiateVariableFont(TTFont(FONT), {"wght": weight})
    data = io.BytesIO(); f.save(data)
    font = hb.Font(hb.Face(data.getvalue()))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
    s, glyphs, names = EM / f["head"].unitsPerEm, f.getGlyphSet(), f.getGlyphOrder()
    pen = SVGPathPen(glyphs, lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    for g, p in zip(buf.glyph_infos, buf.glyph_positions):
        glyphs[names[g.codepoint]].draw(TransformPen(pen, (s, 0, 0, -s, x + p.x_offset * s, base)))
        x += p.x_advance * s + TRACK * EM
    return pen.getCommands(), x


def logo(ink, one=None):
    h = TTFont(FONT)["hhea"]; upm = TTFont(FONT)["head"].unitsPerEm
    base = EM * (.5 + (h.ascent + h.descent) / upm / 2)
    a, x = word("startup", 400, SIZE + GAP, base)
    b, x = word("xo", 700, x + XO_GAP, base)
    w = round(x - TRACK * EM, 1)
    tall = round(max(SIZE, base + .25 * EM), 1)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {tall}" role="img" aria-label="Startupxo">'
            f'<g transform="scale({SIZE / 64:.5f})">{mark(one)}</g><path fill="{ink}" d="{a}{b}"/></svg>\n')


def square(one=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Startupxo">{mark(one)}</svg>\n'


for name, svg in {"logo": logo(INK), "logo-on-dark": logo(LIGHT), "logo-black": logo("#000", "#000"), "logo-white": logo("#fff", "#fff"),
                  "mark": square(), "mark-black": square("#000"), "mark-white": square("#fff")}.items():
    open(os.path.join(OUT, name + ".svg"), "w").write(svg)
print("ok")
