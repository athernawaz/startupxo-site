# Colours

RGB values are for slides and documents. CMYK and Pantone have not been chosen: ask before a print job.

| Name | Hex | RGB | Contrast |
|---|---|---|---|
| Cobalt | `#1B42E0` | 27, 66, 224 | 6.9 on canvas, white on it 7.2 |
| Cobalt hover | `#1331B5` | 19, 49, 181 | Buttons only |
| Signal cyan | `#00D2FF` | 0, 210, 255 | 10.5 on obsidian, 1.7 on canvas |
| Obsidian | `#0E1117` | 14, 17, 23 | 18.1 on canvas |
| Canvas | `#FAFAFB` | 250, 250, 251 | |
| White | `#FFFFFF` | 255, 255, 255 | |
| Border | `#E4E7EC` | 228, 231, 236 | |
| Body text | `#475467` | 71, 84, 103 | 7.4 on canvas |
| Muted text | `#667085` | 102, 112, 133 | 4.8 on canvas |
| Body on cobalt | `#E2E8FF` | 226, 232, 255 | 5.9 on cobalt |

On obsidian: text `#F8FAFC` (18.1), body `#94A3B8` (7.4), card `#161B26`, raised `#1F2636`, border `#262E3F`. `#64748B` reaches only 4.0, so use it for large or decorative things.

- Cobalt on obsidian is 2.6: fine for a solid panel or button with white text, never for small text.
- Cyan on cobalt is 4.0: fine for the ring in the logo, never for small text.
- Green `#178A5B`, amber `#F0A020` and coral `#E5543B` mean fine, ask a person, and stopped. They belong to the product examples and loops only, always with a word next to them.
- The one allowed glow: `radial-gradient(circle at 50% 0%, rgba(27,66,224,.25), rgba(0,210,255,.08) 45%, transparent 75%)` on obsidian.
- Charts: cobalt for the series that matters, greys for the rest, cyan for one point a person decides.

In the website never write a hex value in the CSS. Use the tokens at the top of `style.css`.
