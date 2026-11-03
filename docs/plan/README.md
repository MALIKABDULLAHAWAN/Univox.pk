# UniVox PK — Plan Index

Source: `UniVox PK Project Plan.md` (Nov 2, 2026 · @Malik Abdullah Awan)

This directory splits the master plan into one self-contained file per topic so each team area knows where its spec lives. Read `AUDIT.md` last — it cross-checks every file against the master plan.

## Files

| # | File | Topic |
|---|------|-------|
| 01 | `01-problem-users.md` | Problem, users, design assumptions |
| 02 | `02-mvp-scope.md` | In-scope vs deferred, current code status |
| 03 | `03-trust-verification.md` | Verified affiliation, evidence, peer confirmation, credibility score, tamper evidence, abuse rules |
| 04 | `04-departments-courses-instructors.md` | University → Department → Course/Instructor model, why course is the review unit, who can rate what |
| 05 | `05-ai-moderation.md` | AI screening of comments, outcomes, humans decide, languages, audit log, privacy, summaries |
| 06 | `06-budget-ranking.md` | Score formula, Bayesian average, budget tiers, department & university ranking, minimum evidence |
| 07 | `07-product-experience.md` | Three user journeys, low-bandwidth, language |
| 08 | `08-design-theme.md` | Visual identity, color tokens, typography, shape/depth/imagery |
| 09 | `09-responsive-layout.md` | Breakpoints, grid, navigation, responsive rules |
| 10 | `10-navigation.md` | Search-first nav, thumb zone, breadcrumbs, shareability |
| 11 | `11-components.md` | Component catalogue with design + states |
| 12 | `12-motion-animation.md` | Motion tokens, animation catalogue, rules |
| 13 | `13-accessibility-rtl-bandwidth.md` | WCAG AA, dark mode, RTL, low bandwidth |
| 14 | `14-architecture-data-model.md` | Next.js app, Prisma, 21 models in 4 groups |
| 15 | `15-tech-stack.md` | Layer table, versions, what to add |
| 16 | `16-security-privacy-moderation.md` | Legal, moderation, auth, API protection, uploads, data |
| 17 | `17-quality-performance.md` | Test strategy, metrics targets |
| 18 | `18-roadmap.md` | Phases and gates |
| 19 | `19-launch-growth.md` | Seed data, reviewers, launch approach, success measures |
| 20 | `20-risks-open-questions.md` | Risk table, open questions |
| 21 | `21-page-specs.md` | Per-page specifications (Home, browse, university, department, course, instructor, compare, rankings, review form, auth, dashboard, moderation, static) |
| — | `AUDIT.md` | Cross-check audit of every file vs master plan |

## Stack (at a glance)

Next.js 14.2.4 · TypeScript 5.6.2 · TailwindCSS 3.4.1 · Framer Motion 11 · PostgreSQL 14+ · Prisma 5.16.0 · NextAuth.js 4.24.7 · bcryptjs 3.0.3 · Zod 3.23.8 · Jest / Playwright / Puppeteer · Vercel (primary)

## Status today

Auth + 15-model Prisma schema exist. Design tokens exist. Still to build: root layout, university card, search component, review form. Seed data needs real universities.
