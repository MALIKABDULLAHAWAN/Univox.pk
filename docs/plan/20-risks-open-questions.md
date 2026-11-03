# 20 — Risks, Open Questions & Next Steps

Source: UniVox PK Project Plan.md → "Risks, open questions and next steps"

## Risk table

| Risk | Effect | Mitigation |
| --- | --- | --- |
| University legal complaint | Takedowns, reputational damage | Legal review, clear terms, appeal process |
| Too few reviews at launch | Empty pages, no trust | Seed 3–5 campuses first, hide scores under 5 reviews |
| Fake or coordinated reviews | Loss of credibility | Verified affiliation, one review per year, anomaly checks |
| Stale fee data | Wrong rankings | Source link and last-updated date on every fee |
| Moderation load | Slow responses | Clear queue, response target, limit launch scope |

## Open questions

- Who verifies student cards and fee vouchers, and how many hours a week will that take?
- Which legal entity runs the site and holds user data?
- What hosting budget is available, and does it allow a managed PostgreSQL instance?
- Are official fee schedules licensed for reuse, or only quoted with a link?
- Which AI service screens comments, and do its terms allow student text to be sent to it?
- Where will each university's department, course and instructor lists come from, and who keeps them current?
- Will universities or instructors be allowed a public reply, and under what rules?

## Next steps

- [ ] Rebuild the root layout, university card and search component
- [ ] Build the review form with evidence upload and hashing
- [ ] Collect fee data for the first 25 universities
- [ ] Write the ranking method page and tune the weights
- [ ] Get a lawyer's view and draft terms and a takedown policy
- [ ] Replace the Mermaid diagrams in the repo README so they render (use `flowchart LR` and `flowchart TD`)
