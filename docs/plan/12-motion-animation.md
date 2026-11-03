# 12 — Motion & Animation

Source: UniVox PK Project Plan.md → "Motion and animation"

Motion should explain what changed and add polish without slowing anyone down. Built with Framer Motion.

## Motion tokens

| Token | Value | Use |
| --- | --- | --- |
| fast | 120 ms | Hover, press, color changes |
| base | 200 ms | Menus, tooltips, toasts, small reveals |
| slow | 320 ms | Sheets, drawers, step changes |
| page | 400 ms | First load and route entrance |
| ease-out | cubic-bezier(0.2, 0, 0, 1) | Things entering the screen |
| ease-in | cubic-bezier(0.4, 0, 1, 1) | Things leaving the screen |
| spring | stiffness 400, damping 30 | The sliding tab pill and the compare tray |

## Animation catalogue

| Where | Trigger | Motion | Timing |
| --- | --- | --- | --- |
| Home hero | First load | Headline, search field and shortcuts fade in while rising 24 px, one after another | page, 60 ms between items |
| Card lists | List appears or filters change | Cards fade in and rise 12 px; only the first 8 are staggered, the rest appear together | base, 40 ms stagger |
| Route change | Navigating to another page | Old content fades out, new content fades in while rising 8 px; the top bar stays put | 120 ms out, 200 ms in |
| Top bar | Scrolling | Gains frosted background after 8 px; on phones slides up out of view on scroll down and returns on scroll up | base |
| Bottom tab pill | Switching tab | Pill slides to the new tab with a spring; icon changes from outline to filled | spring |
| Buttons | Hover (desktop), press | Hover lifts 1 px and deepens the shadow; press scales to 0.97 | fast |
| University card | Hover (desktop), press (touch) | Hover raises 4 px, grows the shadow and zooms the image to 1.03; touch press scales to 0.98 | base, image 400 ms |
| Score ring and bars | First time scrolled into view | Ring and bars fill from zero and the number counts up; plays once per page view | 800 ms, ease-out |
| Budget slider | Dragging | Thumb grows slightly; the rupee amount and tier label update live; result count crossfades | fast |
| Filter sheet or drawer | Open and close | Sheet slides up from the bottom (drawer from the end edge); backdrop fades | slow |
| List reordering | Sort or filter change | Cards glide to their new positions instead of jumping | base |
| Review form steps | Next and back | Step slides in from the end edge and out to the start edge (reversed in right-to-left); progress bar fills | slow |
| Star rating | Selecting a rating | Stars fill one after another | 40 ms each |
| Validation | Field fails | Error message fades in under the field and the border turns red; no shaking | base |
| Upvote | Tap | Icon pops to 1.25 and settles; the count rolls to its new number | base |
| Compare tray | First university added, last removed | Tray springs up from the bottom edge and back down | spring |
| Toast | Appears, dismissed | Slides in 16 px and fades; leaves by fading | base |
| Skeleton to content | Data arrives | Grey shimmer sweeps across while loading; content fades in over the skeleton | 1.4 s loop, 150 ms swap |
| Theme switch | Toggle | Background, text and border colors transition | base |
| Language switch | Toggle | Content fades, direction flips, content fades back in | 150 ms each way |

## Rules

- Animate only **transform and opacity** — the phone's graphics chip handles them cheaply. Never animate width, height or position.
- Nothing blocks interaction: users can click or scroll while an animation plays.
- **Reduced motion.** When the device asks for reduced motion, replace slides, rises, zooms and count-ups with a short fade, and turn off stagger and shimmer.
- **Low-bandwidth mode.** When the browser reports data-saver, or the device has little memory, drop the frosted blur, the hero entrance and image zoom, and keep only fades.
- No autoplaying video, no parallax, no looping decoration.
