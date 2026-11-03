# 07 — Product Experience

Source: UniVox PK Project Plan.md → "Product experience"

## Three journeys

1. **Find and compare.** Land on the homepage, filter by city, program and budget, open two or three university pages and compare fees, score and recent reviews side by side.
2. **Write a review.** Sign in, verify enrolment, rate the university on fixed criteria, add text and optional evidence, then submit for peer confirmation.
3. **Keep it honest.** Confirm, upvote or flag other students' reviews and watch your credibility tier grow.

## Low-bandwidth design

- Server-render public pages
- Lazy-load images as WebP
- Split code by route
- Keep touch targets at least 44 px
- Initial JavaScript budget about **200 KB gzipped**, enforced in CI
- Offline use is a later improvement: a saved comparison cached as a progressive web app

## Language

English and Urdu interface strings ship in the MVP using an i18n library, with right-to-left layout tested on every page. Punjabi follows in phase 2 and should be written in **Shahmukhi**, the script Pakistani Punjabi readers use, with native-speaker review. Reviews stay in the language they were written in.
