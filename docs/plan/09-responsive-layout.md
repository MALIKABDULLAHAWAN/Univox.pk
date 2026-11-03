# 09 — Responsive Layout Across Devices

Source: UniVox PK Project Plan.md → "Responsive layout across devices"

Design phone-first at 360–414 px wide and enhance upward. Content is never hidden on small screens; it is reorganised. Every interactive target is at least 44 × 44 px, and no page scrolls sideways at any width.

| Device | Width | Grid | Navigation | Filters and search | Other changes |
| --- | --- | --- | --- | --- | --- |
| Phone, portrait | under 640 px | 1 column, 16 px side margin | Slim top bar plus bottom tab bar | Search opens full screen; filters open in a bottom sheet | Cards stack full width; comparison shows 2 universities, swipe between them |
| Phone, landscape | under 900 px wide, under 500 px tall | 2 columns | Top bar only, bottom bar hidden | Same bottom sheet | Hero is shortened so content shows without scrolling |
| Tablet | 640–1023 px | 2 columns, 24 px margin | Top bar with icons and labels; bottom bar removed | Filters in a side drawer from the end edge | Compare shows up to 3 universities side by side |
| Laptop | 1024–1279 px | 3 columns beside a 280 px filter sidebar | Full top bar with inline search | Filters sit permanently in the sidebar | Hover states and keyboard shortcuts become available |
| Desktop | 1280 px and up | 3–4 columns, content capped at 1280 px | Same as laptop; breadcrumbs shown on detail pages | Sidebar stays sticky while the list scrolls | Compare tray docks at the bottom; spare width becomes margin, not wider text |

## Rules that hold at every size

- Body text lines stay between 45 and 75 characters.
- Images and cards reserve their space before loading so nothing jumps (layout shift under 0.1).
- Tables become stacked cards on phones, with the label shown beside each value.
- Touch devices use press states instead of hover; hover-only effects never carry information.
- Text must stay usable at 200% browser zoom and on phones with large system fonts.
