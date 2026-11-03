# 08 — Design Theme & Visual Identity

Source: UniVox PK Project Plan.md → "Design theme and visual identity"

The interface should feel **trustworthy, calm and student-friendly**: closer to a well-edited guidebook than a flashy ad. Deep green and warm neutrals signal credibility and nod for Pakistan without copying the flag. An amber accent marks the things students act on.

## Principles

1. **Trust first.** Verified badges, source links and last-updated dates are always visible, never hidden in menus.
2. **Money is never hidden.** Fees and budget tier appear on every university card and page.
3. **Light on every device.** Pages must work on a mid-range phone over 3G; decoration is the first thing to be removed.
4. **Equal in both directions.** Urdu right-to-left layouts are designed, not mirrored as an afterthought.

## Color tokens

All colors are HSL tokens defined once as CSS variables and switched by light or dark theme. Check every text and background pair with a contrast checker against the WCAG AA target of 4.5:1 before release.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| background | hsl(40 25% 98%) | hsl(165 22% 7%) | Page background |
| surface | hsl(0 0% 100%) | hsl(165 18% 10%) | Cards, sheets, inputs |
| surface-muted | hsl(40 20% 95%) | hsl(165 16% 13%) | Filter bars, table stripes |
| border | hsl(40 15% 88%) | hsl(165 12% 20%) | Dividers, card outlines |
| text | hsl(160 25% 10%) | hsl(40 20% 94%) | Headings and body |
| text-muted | hsl(160 10% 38%) | hsl(165 8% 66%) | Secondary text, captions |
| primary | hsl(162 70% 22%) | hsl(160 55% 52%) | Buttons, links, active states |
| primary-soft | hsl(162 45% 94%) | hsl(162 30% 16%) | Selected chips, highlights |
| accent | hsl(38 92% 50%) | hsl(40 95% 58%) | Stars, key calls to action, score ring |
| success / warning / danger | hsl(145 63% 32%) / hsl(32 95% 40%) / hsl(0 72% 45%) | lighter versions of each | Form feedback, flags, moderation |

### Budget tier colors

Green for Budget-friendly, amber for Mid-range and violet (hsl(262 52% 47%)) for Premium. Every tier also carries a text label and an icon, so color is never the only signal.

## Typography

- **Headings:** Instrument Serif (calm editorial feel). **Body and interface:** Inter. **Numbers in tables and code:** JetBrains Mono, used sparingly.
- **Urdu and Punjabi (Shahmukhi):** Noto Nastaliq Urdu. Neither Inter nor Instrument Serif has Arabic-script glyphs, and Nastaliq needs about 2.0 line height and roughly 10% larger text to stay readable.
- **Scale (phone / desktop):** display 34 / 48, page title 28 / 36, section title 22 / 28, card title 20, body 16 with 26 line height, small 14, caption 12. Body text never drops below 16 on phones (stops iOS zooming into inputs).
- Digits stay Western (0–9) in both languages so fees and scores read the same everywhere.

## Shape, depth and imagery

- **Radius:** pill (fully rounded) for buttons and chips, 12 px for inputs, 24 px for repeated cards, 40 px only for large hero and feature panels. The original 40 px on every card wastes space on small phones.
- **Spacing:** a 4 px grid; sections separated by 48 px on phones and 80 px on desktop.
- **Glass effect:** frosted blur only on the top bar, the compare tray and bottom sheets, never on content cards (blur is costly on low-end phones and lowers text contrast).
- **Shadows:** two levels only — a soft resting shadow and a larger hover shadow; dark mode uses borders instead of shadows.
- **Imagery:** university logos with an initials fallback, optimized WebP with a blurred placeholder. Campus photos only where the university has granted permission. An optional faint geometric star pattern (4–6% opacity) in the hero adds local character at almost no cost.
