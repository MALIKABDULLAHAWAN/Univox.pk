# 17 — Quality & Performance

Source: UniVox PK Project Plan.md → "Quality and performance"

Test the logic that matters most, and keep end-to-end tests to the journeys that would hurt if they broke. A test count is not a goal; stable coverage of critical paths is.

## Test strategy

- **Unit (Jest):** ranking maths, Bayesian averaging, budget tiers, review hashing, validation schemas.
- **Integration:** API routes against a disposable PostgreSQL database.
- **End to end (Playwright):** sign-in, search and filter, submit a review, confirm and flag, and the Urdu right-to-left layout, each run on a mobile viewport.

## Metrics targets

| Metric | Target |
| --- | --- |
| Largest Contentful Paint | under 2.5 s on throttled Slow 4G |
| Interaction to Next Paint | under 200 ms |
| Cumulative Layout Shift | under 0.1 |
| Initial JavaScript | about 200 KB gzipped |

Run Lighthouse CI on every pull request and fail the build when a target is missed.
