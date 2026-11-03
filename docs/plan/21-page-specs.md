# 21 — Page Specifications

Source: UniVox PK Project Plan.md → "Page specifications"

Every page has **four states** designed in advance: loading (skeletons that match the final layout), empty, error with a retry button, and offline.

## Home

- **Purpose:** let a visitor start a search in under five seconds and understand why the reviews can be trusted.
- **Layout, top to bottom:** hero with a headline, a large search field and budget slider; a Continue card for returning visitors; trending departments; three budget-tier shortcuts (Budget-friendly, Mid-range, Premium); featured universities; how verification works in three steps; recent verified reviews; footer.
- **Phone:** the search field and slider stack, tier shortcuts scroll sideways, and everything below is a single column.

## Universities (browse)

- **Purpose:** find and shortlist universities.
- **Layout:** result count and sort menu on top; filters for province, city, program, budget tier and yearly budget; a grid of university cards. Active filters show as removable chips above the grid.
- **Behavior:** results update as filters change, with a short crossfade; the URL always reflects the filters; pagination loads 12 cards at a time with a "Show more" button instead of infinite scroll, so the footer stays reachable.
- **Empty state:** says which filter removed everything and offers to clear it.

## University page

- **Header:** logo, name, city, tier badge, overall score ring with breakdown, yearly fee range and two actions: Compare and Write a review.
- **Overview tab:** short description, score breakdown bars (cost, reviews, scholarships, infrastructure), highlights and contact links.
- **Reviews tab:** rating summary, filters (program, year, verified level), and review cards. Until 5 verified reviews exist it shows a "not enough reviews yet" message instead of a score.
- **Fees and scholarships tab:** fee table per program with the source link and last-updated date, plus scholarship list.
- **Departments tab:** the department search and the ranked department list; each department opens its own page, which lists its programs.

### Department search

A search field sits directly under the header, with suggestions as you type. Below it, departments are listed by rank, each showing its score ring, number of verified reviews and program fee. Choosing one opens its department page.

## Department page

- **Purpose:** show how good one department is and let students dig into its courses and instructors.
- **Header:** department and university name, department score ring, rank such as "3rd of 12 for Computer Science", program fee range, and a Write a review button.
- **Tabs:** Overview (score breakdown, facilities and labs, programs), Courses and Instructors (one tab with a switch at the top), and Ranking (this department compared with the same department at other universities).
- **Courses and Instructors switch:** a two-option control. Courses is the default; Instructors appears once there is enough data. Both lists support search, sort by rating or workload, and show the rating and review count for each item.

## Course page

- **Header:** course code and title, department, rating summary with criteria bars (content, workload, difficulty, assessment fairness, usefulness), and the instructors who taught it, grouped by term.
- **Comments:** verified comments underneath, filterable by term and instructor, each marked "Verified for this course". Held or rephrased comments never appear until cleared.
- **Actions:** Write a review for this course, upvote, flag, and an optional AI summary of common themes once there are 5 or more reviews.

## Instructor page

- **Header:** name, department and courses taught. The teaching score appears only after 5 verified reviews; before that the page shows the course comments and a "Not enough reviews yet" note.
- **Body:** score by course and by criterion, comments filtered to this instructor, a public reply from the instructor if they have added one, and a Report a problem link that goes to the moderators.

## Compare

- **Purpose:** put 2–3 universities side by side on fees, score, tier, scholarships and review themes.
- **Layout:** sticky header with each university's name; rows grouped by topic; the best value in each row gets a subtle highlight plus a text marker.
- **Phone:** two universities at a time with a swipe or a selector to change which two are shown.

## Rankings and method

- **Purpose:** show the budget-adjusted ranking and explain how it is calculated.
- **Layout:** ranking list with the same filters as Universities, and a clear "How this score works" panel showing weights, data sources and the fee update date.

## Write a review

- **Purpose:** collect an honest, verifiable review with as little friction as possible.
- **Steps:** (1) choose university and program, (2) verify enrolment, (3) rate each criterion with stars, (4) write the review, (5) optionally attach evidence, (6) preview and submit. A progress bar shows the step, and answers are saved as a draft in case the connection drops.
- **Validation:** errors appear next to the field in words, never by color alone. The preview shows exactly how the review will look, including that it appears under a pseudonym.
- **After submitting:** a confirmation screen explains that the review goes to peer confirmation and links back to the university page.

## Sign in and sign up

One centred card with three choices: Google, email link, or email and password. The email-link option sends a message and moves to a "check your inbox" screen with a resend timer. Password rules appear as a live checklist.

## Dashboard and Profile

- **Dashboard:** the person's reviews with their status (pending, confirmed, flagged), credibility tier and progress to the next tier, saved universities and notifications.
- **Profile:** display name (pseudonym), verified universities, language, theme and account deletion.

## Moderation queue (moderators only)

A table of flagged and unverified items with review text, evidence viewer, flag reasons and actions: approve, request more evidence, remove with a reason. Desktop-first, but usable on a tablet.

## Static pages

About, How verification works, How ranking works, Terms, Privacy and Takedown request, all in the plain reading layout: a single centred column with a sticky contents list on desktop.
