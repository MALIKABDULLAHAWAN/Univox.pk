# 06 — Budget-Adjusted Ranking

Source: UniVox PK Project Plan.md → "Budget-adjusted ranking"

## Score formula

S = 0.30 C + 0.35 R + 0.15 H + 0.20 I

C = cost (lower fees score higher), R = student reviews, H = scholarship availability, I = infrastructure. Each component normalised to 0–100 within the programs being compared. Weights are starting assumptions to tune against real usage — the method page should say so.

## Rules

- **Fees are compared per program**, never university-wide (an engineering degree and a BBA are not comparable).
- **Reviews use a Bayesian average**, which pulls universities with few reviews toward the overall mean so three glowing reviews cannot top the list.
- **Budget tiers come from fee percentiles** for each program: bottom third Budget-friendly, middle third Mid-range, top third Premium. Tiers update as data is added instead of fixed rupee cut-offs.
- **A budget filter beats a weight.** If a visitor enters a yearly budget, universities above it are hidden or marked, not merely ranked lower.
- **Every score shows its breakdown** and the date each fee was last verified, with a source link to the official fee schedule.

## Validation

Before launch, compare the output for 20–30 well-known universities against what students expect and adjust weights if the results look wrong.

## Department ranking and the university score

Ranking starts from the department. A visitor first chooses what they want to study (Computer Science, Artificial Intelligence, Mechanical Engineering) and sees universities ranked for that department only.

### Department score

Uses the same four components as above, but with department inputs: the fee for that department's program, verified course ratings, the department's facilities and labs, and its scholarships.

### No double counting

Course and instructor ratings come from the same reviews, so only the course ratings enter the department score. The instructor view is for display.

### University score

S_U = sum over departments of w_d * S_d, where sum w_d = 1

Weights follow each department's share of enrolled students when known, and are equal otherwise.

### Minimum evidence

A department counts only after it has enough verified reviews (5 to start). The university page says how many departments the score rests on (e.g. "based on 4 of 7 departments") and is labelled Partial when coverage is low.

### No hiding

The university page also shows its best and weakest rated departments, so a strong department cannot mask a weak one.

### Shared department names

Use one standard list of department names across universities so "CS" and "Computer Science" are ranked together.
