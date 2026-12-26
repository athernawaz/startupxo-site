# Logo

X is any work. O is its owner. The X is the work an agent takes over, and the cyan ring on its upper right arm is the person who owns it.

| File in `assets/` | Use |
|---|---|
| `logo.svg`, `logo.png` | Light backgrounds. The default |
| `logo-on-dark.svg`, `logo-on-dark.png` | Obsidian, and on cobalt, where the square melts into the background |
| `logo-black.svg`, `logo-white.svg` | One-colour print, engraving, partner logo rows |
| `mark.svg`, `mark.png` | The square alone: profile picture, app icon, favicon, under 90 px wide |
| `mark-black.svg`, `mark-white.svg` | The square alone in one colour |

The one-colour versions are cut-outs, so the background shows through the X and O. The name in the SVG files is outlines, so no font is needed.

- Clear space: half the width of the square on every side.
- Smallest size: full logo 90 px or 24 mm wide, mark 16 px or 5 mm.
- App and profile pictures that get rounded corners: scale the X and O to 80% on a full cobalt square (`static/icon-512.png` in the site repository).
- Do not redraw, recolour, rotate, stretch or outline it, add a shadow, or set it on a busy photo.
- The old "xo." wordmark with a blue dot and the orange logo are retired.

Product icons are in `logos/xo-*.svg` and `logos/finance-reporting.svg` in the site repository. They are black on light and white on dark, never blue. XO Role, XO Eval and XO Proof are Ather's own drawings: never change them.

The shape lives in three places that must stay the same: `MARK` in `build2.py`, `SVG` in `make_assets.py`, and `scripts/make_logo_files.py` here, which makes the files above.
