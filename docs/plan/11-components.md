# 11 — Components

Source: UniVox PK Project Plan.md → "Components"

Build each component once, with every state, and reuse it everywhere.

| Component | Design | States |
| --- | --- | --- |
| Button | Pill shape. Primary (solid green), secondary (outlined), ghost (text only). Heights 48 px large, 40 px default, 32 px compact; compact is only for dense desktop tables | Default, hover, pressed, focus ring, disabled, loading spinner |
| Chip | Pill, 36 px high, used for filters and tags; selected chips use the primary-soft fill and a check icon | Default, selected, removable, disabled |
| University card | 24 px radius; logo or initials, name, city, tier badge, score ring, yearly fee range, review count, scholarship tag; Compare and Save actions at the bottom | Default, hover (desktop), pressed (touch), selected for compare, loading skeleton |
| Review card | Pseudonym and avatar initials, verified badges, criteria ratings, text clamped to 6 lines with "Read more", evidence thumbnails, upvote, downvote, flag | Default, expanded, voted, flagged by you, pending, removed by moderator |
| Badges | Verified student, Evidence attached, Community confirmed; each has an icon and text | Static, with a tooltip explaining what it means |
| Score ring | Circular score 0–100 in the accent color with the number at the centre; below the 5-review threshold it shows a dashed outline and "Not enough reviews" | Loading, scored, not enough reviews |
| Text input | 48 px high, 12 px radius, label always above (never only a placeholder), helper text below, error text replaces helper text | Default, focus, filled, error, disabled |
| Budget slider | Large thumb for touch, shows the rupee amount and the tier it falls in, supports keyboard arrows | Default, dragging, disabled |
| Bottom sheet and drawer | Used for filters on phones and tablets; drag handle, dimmed backdrop, closes on swipe down, backdrop tap or Escape | Open, closed, dragging |
| Toast | Short confirmation or error at the bottom on phones and top-end corner on desktop; dismisses after 5 seconds or on swipe | Success, error, info |
| Skeleton | Grey blocks matching the final layout of cards and rows | Loading only |
| Empty state | Simple line illustration, one sentence saying what is missing and one button to fix it | Per page |

## Icons

One outline icon set (e.g. Lucide), 24 px, 1.5 px stroke. Directional icons (arrows, chevrons, back) mirror in right-to-left layouts; others (search, heart, star, check) do not.

## University card detail

The score ring is the strongest element on the card, the fee range is the second, and the tier badge is the smallest. A card must be readable in two seconds, so beyond the name and city it shows only five things: score, fee range, tier, review count and, when one exists, a scholarship tag.
