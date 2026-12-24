---
name: startupxo-brand
description: Startupxo's brand - logo, colours, fonts, voice, photos and motion. Use for anything made for Startupxo, such as a page, deck, document, LinkedIn post, poster, ad, image or email.
---

# Startupxo brand

Startupxo helps Danish and Nordic companies put AI agents to work, on data they can trust and in cloud they control. It is based in Copenhagen.

**The one idea:** agents do the work, a named person decides. The logo says it (the cyan O is the person in charge), the headline says it, and every design should show it.

**The feel:** a precise, calm, high-contrast editorial page. Nordic and human, never science fiction.

This file is enough for most work. In the `startupxo-site` repository, read the reference file for the part you are making: `references/logo.md`, `colors.md`, `typography.md`, `voice.md`, `imagery-and-motion.md`. `assets/identity-board.jpg` shows it all together. For the website, `CLAUDE.md` and `style.css` in that repository are the source of truth and win over this skill.

## Logo

A cobalt square with a white X whose upper right arm is a cyan O, then the name in lower case with "xo" in bold. Use the files in `assets/`. If you do not have them, use this exact mark and never draw your own version:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1B42E0"/><path d="M10 10 54 54M10 54 32 32" stroke="#fff" stroke-width="9" fill="none"/><circle cx="45.7" cy="18.3" r="8.25" stroke="#00D2FF" stroke-width="6.5" fill="none"/></svg>
```

The name next to it: Schibsted Grotesk, "startup" at weight 400 and "xo" at weight 700, letter spacing -0.045em. In running text write "Startupxo".

## Colours

| Share | Colour | Hex | Use |
|---|---|---|---|
| 60% | Canvas, white | `#FAFAFB`, `#FFFFFF` | Backgrounds, cards |
| | Obsidian | `#0E1117` | Dark bands, main text |
| 30% | Cobalt | `#1B42E0` (hover `#1331B5`) | Buttons, second line of a headline, solid panels |
| 10% at most | Signal cyan | `#00D2FF` | Tiny accents: the dot, the ring, a check on dark |

Body text `#475467`, borders `#E4E7EC`. On obsidian: text `#F8FAFC`, body `#94A3B8`, cards `#161B26`, borders `#262E3F`.

Cyan marks what a person decides. Never set cyan text on a light background, or small cobalt text on obsidian. Text and buttons need 4.5:1 contrast.

## Type

Schibsted Grotesk Medium (500) for headlines, tight: line height 1.04 and letter spacing -0.035em at large sizes. DM Sans for everything else. Both are free on Google Fonts. Sentence case. If neither can be used, Arial.

## Layout

Square corners, 1px borders, no shadows. Left aligned, with a lot of air. Light sections alternate with obsidian bands. A faint grid with small dots on the crossings may sit behind a headline, never behind long text. At most one soft glow per page.

## Voice

Plain, direct and calm. Short sentences, "we" for the company and "you" for the reader. Say what happens, who decides and what the reader gets. Facts have a source.

- Yes: "AI agents that do real work. Your people stay in control."
- No: "Unlock seamless transformation with next-generation AI."

No hype words, exclamation marks or emoji.

## Never

- Purple-to-cyan gradients, neon, robots, glowing brains, sparkles, rounded cards with soft shadows.
- Prices, invented figures, or customers and results without a source. Label an example company "Example, case company".
- A founder story, a founder's name or photo, or academic titles.
- Stock photo people presented as customers or staff.

## With other design skills

Startupxo's rules win over any other skill. Use the other one for its method only.

| Skill | Use it for | Keep in mind |
|---|---|---|
| `frontend-design` | New pages and interfaces | Take colours, type and layout from here. Our small label above a heading, arrow buttons and two-colour headline are chosen on purpose |
| `canvas-design` | Posters, covers, social images | Use our fonts, not the ones in `canvas-fonts/`. Skip the invented art movement |
| `brandkit` | Brand boards and mockups | It is an existing brand: place the real logo file, never let an image model draw it |
| `theme-factory` | Slides and documents | Do not offer the ten themes. The theme is Startupxo, as above |
| `brand-identity` | Checking or extending the brand | Changing the logo, colours or fonts is Ather's decision |
| `brand-guidelines` | Nothing here | It is Anthropic's brand, kept as an example |

## Before you hand over

1. Is the logo the real file, unchanged, with clear space around it?
2. Is cyan a detail, and does it mark a person's decision?
3. Is all text readable, at 4.5:1 or more, with nothing cut off?
4. Is every fact sourced, and is there no price or invented customer?
5. Would it still look like Startupxo with the logo covered?
