# 13 — Accessibility, Themes, RTL & Low Bandwidth

Source: UniVox PK Project Plan.md → "Accessibility, themes, right-to-left and low bandwidth"

## Accessibility (target: WCAG 2.1 AA)

- Text contrast at least 4.5:1, and 3:1 for large text and icons; verified for both themes.
- Everything works with a keyboard: logical tab order, a visible 2 px focus ring, a "Skip to content" link, and Escape closes sheets and menus.
- Semantic HTML first; ARIA only where needed. Rating stars, sliders, tabs and the sheet follow standard patterns so screen readers announce them correctly.
- Color is never the only signal: tiers, errors and highlights always have text or an icon too.
- Images have alt text; decorative images are hidden from screen readers.
- Run an automated check (axe) in the Playwright tests and a manual screen-reader pass on the main journeys before launch.

## Dark mode

- Follows the device setting by default, with a toggle that remembers the choice.
- The page sets its theme before first paint so there is no white flash.
- Dark surfaces get lighter as they rise (background, surface, raised), shadows become borders, and photos are slightly dimmed so they don't glare.

## Right-to-left (Urdu, later Punjabi)

- Use logical CSS properties (start and end instead of left and right) so one stylesheet serves both directions.
- Mirror layout, directional icons, progress bars and slide animations; do not mirror logos, charts' number order, or media controls.
- Names of universities and English words inside Urdu text stay in their own direction.
- Test every page in Urdu at phone width, since long Nastaliq lines break differently from Latin text.

## Low bandwidth and older phones

- Core content works without JavaScript animation; public pages are server-rendered.
- Images are sized per device, use WebP, and load only when near the screen.
- Fonts are subset and use a fallback until loaded; the Urdu font loads only when Urdu is selected.
- Show skeletons immediately and keep drafts of review forms so a dropped connection loses nothing.
- Test on a throttled Slow 4G profile and on a low-end Android device, not only on a developer laptop.
