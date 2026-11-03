# 15 — Tech Stack

Source: UniVox PK Project Plan.md → "Tech stack"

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

## Runtime

Node.js 18 or newer and npm 9 or newer. Redis caching and read replicas are scaling options for later, not MVP needs.
