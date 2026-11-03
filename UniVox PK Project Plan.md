# UniVox PK: Project Plan

Nov 2, 2026 · @Malik Abdullah Awan

## Summary

UniVox PK helps Pakistani applicants choose a university by combining what it really costs with what current students say about it. The promise: verified student reviews plus a ranking that accounts for affordability.

The first release is deliberately small: verified-student reviews, university, department and course pages, search with filters, and a transparent budget-adjusted score. Mobile apps, voice reviews and institution portals wait until the MVP shows real usage. The stack stays as built: Next.js, TypeScript, Prisma, PostgreSQL and NextAuth.

## Problem and users

Applicants today choose from rankings that ignore cost, polished marketing pages, and advice in social media groups. No single place combines fees, scholarships and recent student experience.

- **Applicants and parents** (FSc, A-level and diploma students): need to compare options within a budget.
- **Current students and recent graduates**: write the reviews; they need to be believed and protected from retaliation.
- **Universities** (later): want to see and respond to feedback, but never to edit or remove it.

Design assumption to validate early: most users browse on mid-range phones over 3G or 4G, and many read Urdu more comfortably than English.

## MVP scope

The MVP ships when a visitor can find a university, see its real cost, read verified reviews and write one. Anything else is deferred.

**In the MVP**

- Sign-in by email and password, Google, or magic link
- University, department and course pages with fees, scholarships and a last-updated date
- Search and filters: province, city, department, program, budget
- Verified-student review form with optional evidence
- Peer confirmation, flagging, AI screening of comments and a moderator queue
- Budget-adjusted score with a visible breakdown
- Responsive, low-bandwidth layout in English and Urdu

**Deferred**

- Punjabi interface, voice reviews, React Native app
- University partnerships, response tools and analytics dashboards
- Instructor pages and scores, career and placement data, alumni network
- Scholarship matching

**Where the code stands.** Authentication, the 15-model Prisma schema (which needs six more models for departments, courses and moderation) and the design tokens exist. The root layout, university card, search component and review form still need to be built or rebuilt, and the seed data needs real universities.

## Trust and verification

A review counts only if its author is a verified student of that university. Four layers build on each other:

1. **Verified affiliation.** The reviewer proves enrolment through a university email address, or a student card or fee voucher checked by a moderator. Reviews show a "Verified student" badge and a pseudonym; the real identity stays private.
2. **Evidence.** Photos or documents are optional and earn an "Evidence attached" badge. Uploads are stored privately and stripped of metadata.
3. **Peer confirmation and flags.** Verified students of the same university can confirm or flag a review. Three confirmations mark it "Community confirmed"; flags go to the moderator queue.
4. **Credibility score.** A simple, visible tier based on confirmed reviews and upheld flags. It is a badge first and does not weight ratings until there is enough data to justify it.

**Tamper evidence, not blockchain.** Each review revision stores a SHA-256 hash of its content and a timestamp. Edits create a new revision rather than overwriting the old one. This gives an auditable history at no extra cost, and the site should describe it that way.

**Rules that limit abuse**

- One review per student per university per academic year
- No average score is shown until a university has at least 5 verified reviews
- Staff or affiliated accounts cannot review their own institution

## Departments, courses and instructors

Students choose a degree, not only a university, so the product is organised as University, then Department, then Course or Instructor. Every rating and comment lives at the lowest level where it is true, and scores roll upward from there.

**How a student gets there.** On a university page such as GIKI's, a department search field with suggestions finds a department like Computer Science, Artificial Intelligence or Mechanical Engineering. The department page then offers a switch between Courses and Instructors. Each course or instructor shows its rating, and the verified comments sit underneath.

| Level | What it holds | Rated on | Feeds into |
| --- | --- | --- | --- |
| University | Departments, fees, scholarships | Not rated directly | Overall university ranking |
| Department | Programs, courses, instructors, labs and facilities | Curriculum, labs and facilities, overall teaching | Department ranking and the university score |
| Course | One course, with each time it was taught | Content, workload, difficulty, assessment fairness, usefulness | Department score |
| Instructor | One person, with the courses they taught | Clarity, availability, feedback, grading fairness | Shown on the instructor page; supports the course score |

### Course or instructor: use the course as the unit

Review the **course offering**, meaning one course taught by one instructor in one term, and present it two ways: a course page and an instructor page built from the same verified reviews. A student is never asked to rate "a person" in general. Reasons:

1. **It is fairer.** One instructor can teach an excellent elective and a weak core course. A score tied to the offering keeps that context; a single profile score blurs it.
2. **It is safer.** Open reviews of a named person attract personal attacks and legal complaints. Rating a specific course's teaching keeps comments about teaching and gives moderators a clear scope.
3. **It gathers data faster.** A course collects reviews from every instructor and term; one instructor alone may take years to reach a usable sample.
4. **It is easier to verify.** "I took CS-201 in Fall 2025" can be checked against enrolment evidence. "I know this person" cannot.
5. **It lasts.** Instructors leave or move; the course remains useful to students choosing electives.

**Instructor profile rules**

- Show professional facts only: name, department and courses taught, taken from the university's public faculty listing. No personal details.
- Rate teaching criteria only. Comments about appearance, religion, gender, family or private life are rejected.
- Show an instructor score only after 5 verified reviews across their offerings; before that, show the course comments without a score.
- Instructors can report a comment and add a public reply, but they cannot edit or delete reviews.
- Launch with course reviews. Instructor pages follow once there is enough data and the moderation process has proved itself, which lowers legal risk at the start.

### Who can rate what

- A reviewer must be verified for a specific university **and department**, using the same checks as before: university email, or a student card or fee voucher reviewed by a moderator.
- They rate only courses in their own department, plus electives they confirm taking. Each review names the course, instructor and term, and is marked "Verified for this course".
- One review per student per offering. Reviews of a course can be edited, which creates a new hashed revision rather than overwriting the old one.

### AI review of comments

Every comment passes an automated check before it is shown. The AI screens; it does not decide what is true.

- **What it looks for:** insults and abuse, personal attacks, comments about appearance, religion, gender or family, harassment or misconduct allegations, phone numbers and other personal details, spam, text copied from elsewhere, and off-topic content.
- **Three outcomes:** publish when clean; return to the author with a suggestion to rephrase when it is only rude; hold for a human moderator when it is borderline or accuses someone of misconduct, bribery or plagiarism. Nothing is deleted silently.
- **Humans decide** every removal and every misconduct allegation. The author can appeal and gets a written reason.
- **Languages:** students write in Urdu, English, Roman Urdu and Punjabi, often mixed in one sentence. Test the screening on a labelled sample in each, track wrong decisions per language, and send low-confidence cases to humans.
- **Audit log:** store the original text, the AI decision and reason, any human override and the time, using the same hashing as reviews.
- **Privacy:** send only the comment text to the AI service, never the reviewer's identity, and choose a provider whose terms do not use customer text for training.
- **Summaries:** once a course has 5 or more reviews, an AI-written summary of common themes can be shown, clearly labelled as AI-generated and linking to the comments it comes from.

## Budget-adjusted ranking

The score is a weighted sum of four components, each normalised to 0–100 within the programs being compared:

```latex
S = 0.30\,C + 0.35\,R + 0.15\,H + 0.20\,I
```

C is cost (lower fees score higher), R is student reviews, H is scholarship availability and I is infrastructure. The weights are starting assumptions to tune against real usage, and the method page should say so.

- **Fees are compared per program**, never university-wide, because an engineering degree and a BBA are not comparable.
- **Reviews use a Bayesian average**, which pulls universities with few reviews toward the overall mean so that three glowing reviews cannot top the list.
- **Budget tiers come from fee percentiles** for each program: bottom third is Budget-friendly, middle third Mid-range, top third Premium. Tiers update as data is added instead of relying on fixed rupee cut-offs.
- **A budget filter beats a weight.** If a visitor enters a yearly budget, universities above it are hidden or marked, not merely ranked lower.
- **Every score shows its breakdown** and the date each fee was last verified, with a source link to the official fee schedule.

Validation: before launch, compare the output for 20–30 well-known universities against what students expect and adjust weights if the results look wrong.

### Department ranking and the university score

Ranking starts from the department. A visitor first chooses what they want to study, such as Computer Science, Artificial Intelligence or Mechanical Engineering, and sees universities ranked for that department only.

- **Department score** uses the same four components as above, but with department inputs: the fee for that department's program, verified course ratings, the department's facilities and labs, and its scholarships.
- **No double counting.** Course and instructor ratings come from the same reviews, so only the course ratings enter the department score. The instructor view is for display.
- **University score** is the weighted average of its department scores. Weights follow each department's share of enrolled students when that is known, and are equal otherwise.

```latex
S_U = \sum_{d} w_d \, S_d, \qquad \sum_{d} w_d = 1
```

- **Minimum evidence.** A department counts only after it has enough verified reviews (5 to start). The university page says how many departments the score rests on, for example "based on 4 of 7 departments", and is labelled Partial when coverage is low.
- **No hiding.** The university page also shows its best and weakest rated departments, so a strong department cannot mask a weak one.
- **Shared department names.** Use one standard list of department names across universities so that "CS" and "Computer Science" are ranked together.

## Product experience

Three journeys carry the product:

1. **Find and compare.** Land on the homepage, filter by city, program and budget, open two or three university pages and compare fees, score and recent reviews side by side.
2. **Write a review.** Sign in, verify enrolment, rate the university on fixed criteria, add text and optional evidence, then submit for peer confirmation.
3. **Keep it honest.** Confirm, upvote or flag other students' reviews and watch your credibility tier grow.

**Low-bandwidth design.** Server-render public pages, lazy-load images as WebP, split code by route, and keep touch targets at least 44 px. The initial JavaScript budget is about 200 KB gzipped, enforced in CI. Offline use is a later improvement: a saved comparison cached as a progressive web app.

**Language.** English and Urdu interface strings ship in the MVP using an i18n library, with right-to-left layout tested on every page. Punjabi follows in phase 2 and should be written in Shahmukhi, the script Pakistani Punjabi readers use, with native-speaker review. Reviews stay in the language they were written in.

## Design theme and visual identity

The interface should feel trustworthy, calm and student-friendly: closer to a well-edited guidebook than a flashy ad. Deep green and warm neutrals signal credibility and nod to Pakistan without copying the flag. An amber accent marks the things students act on.

**Principles**

1. **Trust first.** Verified badges, source links and last-updated dates are always visible, never hidden in menus.
2. **Money is never hidden.** Fees and budget tier appear on every university card and page.
3. **Light on every device.** Pages must work on a mid-range phone over 3G; decoration is the first thing to be removed.
4. **Equal in both directions.** Urdu right-to-left layouts are designed, not mirrored as an afterthought.

### Color tokens

All colors are HSL tokens defined once as CSS variables and switched by the light or dark theme. The values below are a starting palette; check every text and background pair with a contrast checker against the WCAG AA target of 4.5:1 before release.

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

**Budget tier colors.** The original plan used green, yellow and red. Red reads as "bad", which is unfair to a premium university, so use green for Budget-friendly, amber for Mid-range and violet (hsl(262 52% 47%)) for Premium. Every tier also carries a text label and an icon, so color is never the only signal.

### Typography

- **Headings:** Instrument Serif, for a calm editorial feel. **Body and interface:** Inter. **Numbers in tables and code:** JetBrains Mono, used sparingly.
- **Urdu and Punjabi (Shahmukhi):** Noto Nastaliq Urdu. Neither Inter nor Instrument Serif has Arabic-script glyphs, and Nastaliq needs about 2.0 line height and roughly 10% larger text to stay readable.
- **Scale (phone / desktop):** display 34 / 48, page title 28 / 36, section title 22 / 28, card title 20, body 16 with 26 line height, small 14, caption 12. Body text never drops below 16 on phones, which also stops iOS from zooming into inputs.
- Digits stay Western (0–9) in both languages so fees and scores read the same everywhere.

### Shape, depth and imagery

- **Radius:** pill (fully rounded) for buttons and chips, 12 px for inputs, 24 px for repeated cards, 40 px only for large hero and feature panels. The original 40 px on every card wastes space on small phones.
- **Spacing:** a 4 px grid; sections separated by 48 px on phones and 80 px on desktop.
- **Glass effect:** frosted blur only on the top bar, the compare tray and bottom sheets, never on content cards, because blur is costly on low-end phones and lowers text contrast.
- **Shadows:** two levels only, a soft resting shadow and a larger hover shadow; dark mode uses borders instead of shadows.
- **Imagery:** university logos with an initials fallback, optimized WebP with a blurred placeholder. Campus photos only where the university has granted permission. An optional faint geometric star pattern (4–6% opacity) in the hero adds local character at almost no cost.

## Responsive layout across devices

Design phone-first at 360–414 px wide and enhance upward. Content is never hidden on small screens; it is reorganised. Every interactive target is at least 44 × 44 px, and no page scrolls sideways at any width.

| Device | Width | Grid | Navigation | Filters and search | Other changes |
| --- | --- | --- | --- | --- | --- |
| Phone, portrait | under 640 px | 1 column, 16 px side margin | Slim top bar plus bottom tab bar | Search opens full screen; filters open in a bottom sheet | Cards stack full width; comparison shows 2 universities, swipe between them |
| Phone, landscape | under 900 px wide, under 500 px tall | 2 columns | Top bar only, bottom bar hidden | Same bottom sheet | Hero is shortened so content shows without scrolling |
| Tablet | 640–1023 px | 2 columns, 24 px margin | Top bar with icons and labels; bottom bar removed | Filters in a side drawer from the end edge | Compare shows up to 3 universities side by side |
| Laptop | 1024–1279 px | 3 columns beside a 280 px filter sidebar | Full top bar with inline search | Filters sit permanently in the sidebar | Hover states and keyboard shortcuts become available |
| Desktop | 1280 px and up | 3–4 columns, content capped at 1280 px | Same as laptop; breadcrumbs shown on detail pages | Sidebar stays sticky while the list scrolls | Compare tray docks at the bottom; spare width becomes margin, not wider text |

**Rules that hold at every size**

- Body text lines stay between 45 and 75 characters.
- Images and cards reserve their space before loading so nothing jumps (layout shift under 0.1).
- Tables become stacked cards on phones, with the label shown beside each value.
- Touch devices use press states instead of hover; hover-only effects never carry information.
- Text must stay usable at 200% browser zoom and on phones with large system fonts.

## Navigation

Navigation is built for people who search before they browse, use one thumb, and expect instant feedback. The goal: any common task takes three taps or fewer, and nobody reaches a dead end.

**Rules**

1. **Search first.** The largest control on Home and in the top bar is search, not a menu.
2. **Thumb zone.** Frequent actions sit in the bottom third of a phone screen; the top holds only identity and status.
3. **Gestures always have buttons.** Every swipe has a visible button equivalent, for accessibility and for people who never discover gestures.
4. **Always know where you are.** Breadcrumb chips show the path and one tap jumps to any level.
5. **Share-friendly.** Every university, department and course has a clean link and a preview image, because students pass links around on WhatsApp and Instagram.
6. **Remember context.** Filters, drafts and the last page viewed are kept, so people can pick up where they stopped.

&#91;embedded content: phone navigation · 6 parts\]

**Bottom tab bar (phones).** Five tabs: Home, Ranks, Review, Saved and Me. Review sits in the centre as a raised round accent button and starts a review from anywhere. On a course page it opens the form already filled with that course; elsewhere it asks "Which course?" and suggests courses from the person's verified department. A sliding pill follows the active tab. Tapping the active tab scrolls to the top, and tapping it again returns that tab to its first screen. A dot on Me shows new confirmations or replies. The bar respects the phone's bottom safe area and is replaced by a step bar inside the review form.

**Top bar.** Logo at the start edge; search, the language switch (EN | اردو) and the theme toggle at the end edge. It is 56 px tall on phones and 64 px on desktop, transparent over the hero and frosted after 8 px of scrolling. On phones it hides on scroll down and returns on scroll up. Laptop and desktop add the links Universities, Rankings, Compare and How it works.

**Universal search**

- Results are grouped as Universities, Departments, Courses and Instructors, best match first.
- It understands shorthand, mixed language and typos: "cs giki", "bba lahore", and Urdu or Roman Urdu spellings.
- Before typing, it shows recent searches and a few trending departments as tappable chips.
- On desktop, "/" or Ctrl/Cmd + K opens search from any page.

**Fewest taps for common jobs**

| Job | Fastest route | Taps |
| --- | --- | --- |
| Open a department | Search "cs giki" and tap the result | 2 |
| See the best universities for a department | Ranks tab, then the department chip | 2 |
| Compare two universities | Tap Compare on two cards, then open the tray | 3 |
| Write a review for a course | Centre Review button, then the suggested course | 2 |
| Save a university | Heart on the card, or swipe right | 1 |
| Resume what you were doing | Continue card at the top of Home | 1 |
| Send a university to a friend | Share button, then the phone's share sheet with a preview image | 2 |

**Gestures (each has a button too).** Swipe a card right to save it and left to add it to Compare; the card follows the finger, shows a check mark, and settles in about 200 ms with an Undo toast. Swipe between tabs on detail pages. Pull down to refresh a list. Swipe a sheet down to close it. Long-press a card for a quick preview of its score and fee. A hint shows each gesture once, then never again.

**Breadcrumb chips.** On deep pages (department, course, instructor) a horizontally scrolling row under the top bar shows University › Department › Course. Tapping any chip jumps up to that level, which replaces long back-button chains.

**Page tabs.** A sticky tab strip sits under the breadcrumbs. A university page has Overview, Departments, Reviews, and Fees and scholarships. Each tab has its own URL so it can be shared, and on phones you can swipe between tabs.

**Continue where you left off.** Home starts with a Continue card showing the last department or course viewed and any unfinished review draft. Filters and sort live in the link and come back when the browser's back button is used.

**Instant feedback.** Saving, voting and comparing update immediately and sync in the background; a failure rolls back with a clear message. Skeletons appear within a split second. Supported phones give a light vibration on key taps such as saving. Toasts offer Undo.

**Desktop and tablet.** Top bar with inline search and the four links; filters in a sidebar on laptop and a drawer on tablet; hovering a card shows a quick preview; breadcrumbs replace the chip row; the Compare tray docks at the bottom.

**Protected pages.** Dashboard, Profile and Review redirect to sign-in and then return the person to where they were, keeping any draft.

**Right-to-left.** In Urdu the whole bar mirrors: logo on the right, chevrons and back arrows flip, swipe directions reverse so "save" still moves toward the start edge, and the tab pill slides the other way.

**Footer.** About, how ranking works, terms, privacy, takedown request and contact, with the language and theme controls repeated.

&#91;embedded content: site map · 13 pages, 5 levels deep at most\]

Any university card can also be added to Compare from the list, so Compare appears as its own entry point rather than hanging off one page.

## Page specifications

Every page has four states designed in advance: loading (skeletons that match the final layout), empty, error with a retry button, and offline.

### Home

- **Purpose:** let a visitor start a search in under five seconds and understand why the reviews can be trusted.
- **Layout, top to bottom:** hero with a headline, a large search field and budget slider; a Continue card for returning visitors; trending departments; three budget-tier shortcuts (Budget-friendly, Mid-range, Premium); featured universities; how verification works in three steps; recent verified reviews; footer.
- **Phone:** the search field and slider stack, tier shortcuts scroll sideways, and everything below is a single column.

### Universities (browse)

- **Purpose:** find and shortlist universities.
- **Layout:** result count and sort menu on top; filters for province, city, program, budget tier and yearly budget; a grid of university cards. Active filters show as removable chips above the grid.
- **Behavior:** results update as filters change, with a short crossfade; the URL always reflects the filters; pagination loads 12 cards at a time with a "Show more" button instead of infinite scroll, so the footer stays reachable.
- **Empty state:** says which filter removed everything and offers to clear it.

### University page

- **Header:** logo, name, city, tier badge, overall score ring with breakdown, yearly fee range and two actions: Compare and Write a review.
- **Overview tab:** short description, score breakdown bars (cost, reviews, scholarships, infrastructure), highlights and contact links.
- **Reviews tab:** rating summary, filters (program, year, verified level), and review cards. Until 5 verified reviews exist it shows a "not enough reviews yet" message instead of a score.
- **Fees and scholarships tab:** fee table per program with the source link and last-updated date, plus scholarship list.
- **Departments tab:** the department search and the ranked department list; each department opens its own page, which lists its programs.

**Department search.** A search field sits directly under the header, with suggestions as you type. Below it, departments are listed by rank, each showing its score ring, number of verified reviews and program fee. Choosing one opens its department page.

### Department page

- **Purpose:** show how good one department is and let students dig into its courses and instructors.
- **Header:** department and university name, department score ring, rank such as "3rd of 12 for Computer Science", program fee range, and a Write a review button.
- **Tabs:** Overview (score breakdown, facilities and labs, programs), Courses and Instructors (one tab with a switch at the top), and Ranking (this department compared with the same department at other universities).
- **Courses and Instructors switch:** a two-option control. Courses is the default; Instructors appears once there is enough data. Both lists support search, sort by rating or workload, and show the rating and review count for each item.

### Course page

- **Header:** course code and title, department, rating summary with criteria bars (content, workload, difficulty, assessment fairness, usefulness), and the instructors who taught it, grouped by term.
- **Comments:** verified comments underneath, filterable by term and instructor, each marked "Verified for this course". Held or rephrased comments never appear until cleared.
- **Actions:** Write a review for this course, upvote, flag, and an optional AI summary of common themes once there are 5 or more reviews.

### Instructor page

- **Header:** name, department and courses taught. The teaching score appears only after 5 verified reviews; before that the page shows the course comments and a "Not enough reviews yet" note.
- **Body:** score by course and by criterion, comments filtered to this instructor, a public reply from the instructor if they have added one, and a Report a problem link that goes to the moderators.

### Compare

- **Purpose:** put 2–3 universities side by side on fees, score, tier, scholarships and review themes.
- **Layout:** sticky header with each university's name; rows grouped by topic; the best value in each row gets a subtle highlight plus a text marker.
- **Phone:** two universities at a time with a swipe or a selector to change which two are shown.

### Rankings and method

- **Purpose:** show the budget-adjusted ranking and explain how it is calculated.
- **Layout:** ranking list with the same filters as Universities, and a clear "How this score works" panel showing weights, data sources and the fee update date.

### Write a review

- **Purpose:** collect an honest, verifiable review with as little friction as possible.
- **Steps:** (1) choose university and program, (2) verify enrolment, (3) rate each criterion with stars, (4) write the review, (5) optionally attach evidence, (6) preview and submit. A progress bar shows the step, and answers are saved as a draft in case the connection drops.
- **Validation:** errors appear next to the field in words, never by color alone. The preview shows exactly how the review will look, including that it appears under a pseudonym.
- **After submitting:** a confirmation screen explains that the review goes to peer confirmation and links back to the university page.

### Sign in and sign up

- One centred card with three choices: Google, email link, or email and password. The email-link option sends a message and moves to a "check your inbox" screen with a resend timer. Password rules appear as a live checklist.

### Dashboard and Profile

- **Dashboard:** the person's reviews with their status (pending, confirmed, flagged), credibility tier and progress to the next tier, saved universities and notifications.
- **Profile:** display name (pseudonym), verified universities, language, theme and account deletion.

### Moderation queue (moderators only)

- A table of flagged and unverified items with review text, evidence viewer, flag reasons and actions: approve, request more evidence, remove with a reason. Desktop-first, but usable on a tablet.

### Static pages

- About, How verification works, How ranking works, Terms, Privacy and Takedown request, all in the plain reading layout: a single centred column with a sticky contents list on desktop.

## Components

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

**Icons.** One outline icon set (for example Lucide), 24 px, 1.5 px stroke. Directional icons (arrows, chevrons, back) mirror in right-to-left layouts; others (search, heart, star, check) do not.

**University card detail.** The score ring is the strongest element on the card, the fee range is the second, and the tier badge is the smallest. A card must be readable in two seconds, so beyond the name and city it shows only five things: score, fee range, tier, review count and, when one exists, a scholarship tag.

## Motion and animation

Motion should explain what changed and add polish without slowing anyone down. It is built with Framer Motion and follows a few fixed rules.

**Motion tokens**

| Token | Value | Use |
| --- | --- | --- |
| fast | 120 ms | Hover, press, color changes |
| base | 200 ms | Menus, tooltips, toasts, small reveals |
| slow | 320 ms | Sheets, drawers, step changes |
| page | 400 ms | First load and route entrance |
| ease-out | cubic-bezier(0.2, 0, 0, 1) | Things entering the screen |
| ease-in | cubic-bezier(0.4, 0, 1, 1) | Things leaving the screen |
| spring | stiffness 400, damping 30 | The sliding tab pill and the compare tray |

**Animation catalogue**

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

**Rules**

- Animate only transform and opacity, which the phone's graphics chip handles cheaply. Never animate width, height or position.
- Nothing blocks interaction: users can click or scroll while an animation plays.
- **Reduced motion.** When the device asks for reduced motion, replace slides, rises, zooms and count-ups with a short fade, and turn off stagger and shimmer.
- **Low-bandwidth mode.** When the browser reports data-saver, or the device has little memory, drop the frosted blur, the hero entrance and image zoom, and keep only fades.
- No autoplaying video, no parallax, no looping decoration.

## Accessibility, themes, right-to-left and low bandwidth

**Accessibility (target: WCAG 2.1 AA)**

- Text contrast of at least 4.5:1, and 3:1 for large text and icons; verified for both themes.
- Everything works with a keyboard: logical tab order, a visible 2 px focus ring, a "Skip to content" link, and Escape closes sheets and menus.
- Semantic HTML first; ARIA only where needed. Rating stars, sliders, tabs and the sheet follow standard patterns so screen readers announce them correctly.
- Color is never the only signal: tiers, errors and highlights always have text or an icon too.
- Images have alt text; decorative images are hidden from screen readers.
- Run an automated check (axe) in the Playwright tests and a manual screen-reader pass on the main journeys before launch.

**Dark mode**

- Follows the device setting by default, with a toggle that remembers the choice. The page sets its theme before first paint so there is no white flash.
- Dark surfaces get lighter as they rise (background, surface, raised), shadows become borders, and photos are slightly dimmed so they don't glare.

**Right-to-left (Urdu, later Punjabi)**

- Use logical CSS properties (start and end instead of left and right) so one stylesheet serves both directions.
- Mirror layout, directional icons, progress bars and slide animations; do not mirror logos, charts' number order, or media controls.
- Names of universities and English words inside Urdu text stay in their own direction.
- Test every page in Urdu at phone width, since long Nastaliq lines break differently from Latin text.

**Low bandwidth and older phones**

- Core content works without JavaScript animation; public pages are server-rendered.
- Images are sized per device, use WebP, and load only when near the screen.
- Fonts are subset and use a fallback until loaded; the Urdu font loads only when Urdu is selected.
- Show skeletons immediately and keep drafts of review forms so a dropped connection loses nothing.
- Test on a throttled Slow 4G profile and on a low-end Android device, not only on a developer laptop.

## Architecture and data model

A single Next.js app serves the pages and the API, and Prisma is its only route to PostgreSQL. This keeps the MVP cheap to host and simple to reason about.

&#91;embedded content: architecture · 3 external services, 4 app layers, 4 model groups\]

The 21 Prisma models fall into four groups: identity, reviews, academics (universities, departments, courses and instructors) and ranking. Middleware guards the dashboard and profile routes, NextAuth handles the three sign-in methods, and uploaded evidence lives in private file storage rather than in the database.

## Tech stack

The stack stays as already built; the last group lists additions this plan needs.

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 14.2.4 | Server-rendered pages, API routes, middleware |
| Language | TypeScript 5.6.2 | Strict typing across client and server |
| Styling | TailwindCSS 3.4.1 | Utility classes on HSL design tokens |
| Motion | Framer Motion 11 | Page and component transitions |
| Database | PostgreSQL 14+ | Relational storage for all 21 models |
| ORM | Prisma 5.16.0 | Typed queries, migrations, seeding |
| Authentication | NextAuth.js 4.24.7, bcryptjs 3.0.3 | Email, Google and magic-link sign-in; password hashing |
| Validation | Zod 3.23.8 | Input schemas for forms and API routes |
| Testing | Jest, Playwright, Puppeteer | Unit tests, end-to-end tests, browser automation |
| Code quality | ESLint, Prettier, Git and GitHub | Linting, formatting, pull-request review |
| Hosting | Vercel (primary), Docker as fallback | Next.js deployment; AWS or DigitalOcean if needed |
| To add | i18n library, rate limiter, private file storage, AI moderation service, Lighthouse CI | Urdu and RTL strings, abuse protection, evidence uploads, comment screening, performance checks |

Runtime: Node.js 18 or newer and npm 9 or newer. Redis caching and read replicas are scaling options for later, not MVP needs.

## Security, privacy and moderation

The biggest non-technical risk is a university objecting to a review, so moderation and legal groundwork come before launch.

- **Legal.** Reviews about named institutions carry defamation exposure. Get a lawyer's view on defamation law and the Prevention of Electronic Crimes Act 2016 before launch, and publish terms that separate opinion from factual claims, plus a takedown and appeal process.
- **Moderation.** Every comment is screened by AI before it appears, and held or flagged reviews enter a human queue with a target response time. Moderators see the evidence; the public sees only the pseudonym.
- **Authentication.** bcrypt for passwords, NextAuth for Google and magic links. Use short-lived sessions (about 7 days instead of 30) and re-check account status on sensitive actions, since a stateless token cannot be revoked on its own.
- **API protection.** Validate every input with Zod, rate-limit sign-in, review and upload endpoints, and set security headers in the Next.js config (Helmet.js is for Express servers and does not apply here).
- **Uploads.** Enforce type and size limits, scan files, store them in a private bucket and serve them through signed URLs.
- **Data.** Prisma parameterises queries; keep encrypted backups and collect only the personal data verification needs.

## Quality and performance

Test the logic that matters most, and keep end-to-end tests to the journeys that would hurt if they broke. A test count is not a goal; stable coverage of critical paths is.

- **Unit (Jest):** ranking maths, Bayesian averaging, budget tiers, review hashing, validation schemas.
- **Integration:** API routes against a disposable PostgreSQL database.
- **End to end (Playwright):** sign-in, search and filter, submit a review, confirm and flag, and the Urdu right-to-left layout, each run on a mobile viewport.

| Metric | Target |
| --- | --- |
| Largest Contentful Paint | under 2.5 s on throttled Slow 4G |
| Interaction to Next Paint | under 200 ms |
| Cumulative Layout Shift | under 0.1 |
| Initial JavaScript | about 200 KB gzipped |

Run Lighthouse CI on every pull request and fail the build when a target is missed.

## Roadmap

Work moves to the next phase when a gate's exit criteria are met, not on a calendar date.

&#91;embedded content: roadmap · 4 phases, 3 gates\]

Phase 0 is where the project stands today: authentication and the schema exist, while the interface and real data do not. Gate 2 is the one that matters most, because it shows whether students will actually write and read reviews.

## Launch and growth

Reviews are the product, so launch is a content problem before it is a marketing one.

1. **Seed the data.** Enter 25–30 universities in Islamabad, Rawalpindi and Lahore with fees and scholarships taken from official fee schedules, each with a source link and date.
2. **Recruit reviewers.** Work with student societies and campus ambassadors to collect the first verified reviews at 3–5 universities before the public launch.
3. **Launch narrowly.** Open to applicants in one admission season in those cities, then expand by city.

Proposed success measures for the first admission season (targets to confirm, not forecasts):

- 150 verified reviews across at least 10 universities
- 10 universities with 5 or more reviews, the threshold for showing a score
- Share of visitors who open a comparison, and share of signed-in users who submit a review
- Less than 2% of reviews upheld as fake or abusive after moderation

## Risks, open questions and next steps

| Risk | Effect | Mitigation |
| --- | --- | --- |
| University legal complaint | Takedowns, reputational damage | Legal review, clear terms, appeal process |
| Too few reviews at launch | Empty pages, no trust | Seed 3–5 campuses first, hide scores under 5 reviews |
| Fake or coordinated reviews | Loss of credibility | Verified affiliation, one review per year, anomaly checks |
| Stale fee data | Wrong rankings | Source link and last-updated date on every fee |
| Moderation load | Slow responses | Clear queue, response target, limit launch scope |

**Open questions**

- Who verifies student cards and fee vouchers, and how many hours a week will that take?
- Which legal entity runs the site and holds user data?
- What hosting budget is available, and does it allow a managed PostgreSQL instance?
- Are official fee schedules licensed for reuse, or only quoted with a link?

* Which AI service screens comments, and do its terms allow student text to be sent to it?
* Where will each university's department, course and instructor lists come from, and who keeps them current?
* Will universities or instructors be allowed a public reply, and under what rules?

**Next steps**

- [ ] Rebuild the root layout, university card and search component
- [ ] Build the review form with evidence upload and hashing
- [ ] Collect fee data for the first 25 universities
- [ ] Write the ranking method page and tune the weights
- [ ] Get a lawyer's view and draft terms and a takedown policy
- [ ] Replace the Mermaid diagrams in the repo README so they render (use `flowchart LR` and `flowchart TD`)
