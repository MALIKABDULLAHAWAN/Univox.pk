# 02 — MVP Scope

Source: UniVox PK Project Plan.md → "MVP scope"

## The MVP ships when

A visitor can find a university, see its real cost, read verified reviews and write one. Anything else is deferred.

## In the MVP

- Sign-in by email and password, Google, or magic link
- University, department and course pages with fees, scholarships and a last-updated date
- Search and filters: province, city, department, program, budget
- Verified-student review form with optional evidence
- Peer confirmation, flagging, AI screening of comments and a moderator queue
- Budget-adjusted score with a visible breakdown
- Responsive, low-bandwidth layout in English and Urdu

## Deferred

- Punjabi interface, voice reviews, React Native app
- University partnerships, response tools and analytics dashboards
- Instructor pages and scores, career and placement data, alumni network
- Scholarship matching

## Where the code stands

- Authentication: done
- 15-model Prisma schema: done (needs six more models for departments, courses and moderation)
- Design tokens: done
- Still to build or rebuild: root layout, university card, search component, review form
- Seed data needs real universities
