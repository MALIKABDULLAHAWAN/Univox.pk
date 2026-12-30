# UniVox PK

Verified student reviews and a budget-adjusted university ranking for Pakistan.

**Live site:** https://univox-pk.vercel.app

The full specification is in `UniVox PK Project Plan.md` and `docs/plan/`.

## Run it

Needs Node 22.12 or newer (22.x) and PostgreSQL 14 or newer.

```sh
cp .env.example .env      # set DATABASE_URL and a long random NEXTAUTH_SECRET
npm ci
npm run db:push
npm run db:seed
npm run dev
```

To get a moderator account, sign up in the app, set `SEED_ADMIN_EMAIL` to that
address and run `npm run db:seed` again.

`npm test` checks the ranking, review, verification, upload and filter rules.
`npm run typecheck` checks types.

## Departments and what students add

A department page lists its courses semester by semester, read from the study
plans of the Bachelor's programs it offers (`src/lib/plan-courses.ts`). A plan
belongs to a department only when it names it, or has the same subject and names
no more than its school. A course gets its own row on its first review. Elective
places in a plan are blank: students add the actual electives.

A student chooses one department in Settings, once; an admin can clear it. They
can read every department, and add, review, confirm or vote only in their own.
University-wide reviews are open to all its students.

A verified student can add a course or a note to their department. It goes live
when five classmates agree and none disagrees. A disagreement, a note the text
filter holds, or two weeks without a result sends it to the admin, who can also
decide anything sooner. A correction of something live marks it disputed until
decided. The rules are in `src/lib/contribution-rules.ts`.

## Put it online for free (Vercel and Supabase)

Vercel's free Hobby plan is for personal, non-commercial use only. Adding ads,
fees or paid listings means moving to a paid plan.

1. In Supabase, create a project (Mumbai region, to match `vercel.json`). Use a
   database password made of letters and numbers only, so it fits in an address.
2. In Vercel, import this repository. Then, from Supabase, **Organization
   settings**, **Integrations**, install the Vercel integration and connect the
   Supabase project to the Vercel project. It fills in the database and key
   settings, so nothing has to be copied. The app reads `POSTGRES_PRISMA_URL`,
   `POSTGRES_URL_NON_POOLING`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, and
   derives the sign-in secret from the last one.

   To set things by hand instead, add these environment variables for
   Production and Preview:

   | Name | Where it comes from |
   | --- | --- |
   | `DATABASE_URL` | Supabase, **Connect**, transaction pooler (port 6543); add `?pgbouncer=true&connection_limit=1` |
   | `DIRECT_URL` | Supabase, **Connect**, session pooler (port 5432) |
   | `NEXTAUTH_SECRET` | A new random string of 32 characters or more |
   | `SUPABASE_URL` | Supabase project URL |
   | `SUPABASE_SECRET_KEY` | Supabase, **API Keys**, a secret key |

3. Deploy. Each build (`vercel-build`) creates or updates the tables, turns on
   row level security, creates the private `evidence` bucket and adds the
   starting data. No local computer is needed.
4. Sign up on the site, add `SEED_ADMIN_EMAIL` with that address, redeploy, and
   then remove the variable.

Preview and production builds share one database. Schema changes that would
lose data stop the build.

Students verify with a code sent to their university email. A card or voucher
photo that a moderator checks is for students who cannot use a code. The email option stays hidden until both
of these are set, and a redeploy picks them up:

| Variable | Value |
| --- | --- |
| `BREVO_API_KEY` | Brevo, **SMTP & API**, **API Keys** |
| `MAIL_FROM` | A sender address verified in Brevo |

To move from a free mailbox to an address on your own domain, verify it in Brevo
and change `MAIL_FROM`. Brevo's free plan sends 300 emails a day; the site stops
at 250. Accepted university domains are in `prisma/seed.ts`.

Free limits to watch: 500 MB database, 1 GB files and 5 GB egress on Supabase
(a free project pauses after a week without activity); 1 million function calls,
4 CPU hours and 100 GB transfer a month on Vercel.

## How a review reaches the page

```mermaid
flowchart TD
  A[Sign up] --> B{Verify enrolment}
  B -->|university email| C[Write review]
  B -->|card or voucher, moderator checks| C
  C --> D[Rule-based pre-screen]
  D --> E[Moderator queue]
  E -->|approve| F[Published]
  F --> G[Peers confirm or flag]
  G -->|flag| E
```

## Parts

```mermaid
flowchart LR
  Browser --> Pages[Next.js pages]
  Browser --> API[API routes]
  Pages --> Prisma --> Postgres[(PostgreSQL)]
  API --> Prisma
  API --> Files[(Private storage bucket)]
```

## Before launch

- **Universities** come from `prisma/universities.json`: every institution on HEC's recognized list, with the page each fact was read on. Edit that file and deploy to add or correct one. A university is never removed by a deploy.
- **Courses by semester** come from `prisma/programs/<university>.json`, one file per university, copied from its own plan of study with the link and the batch it is for. A program with an empty `semesters` list is one the university offers whose plan has not been read; the site says so. Never fill a gap from another source.
- **Departments** come from `prisma/departments/<university>.json`. A deploy adds and corrects them and never removes one, because reviews can point to it.
- **Fees** without a date have not been checked against official schedules. The site says so on each one.
- **Email verification** prints its link to the server log in development and needs an email provider in production.
- **Not built yet:** Urdu interface and right-to-left layout, magic-link sign-in, AI comment screening, instructor pages, theme toggle, Lighthouse CI, end-to-end tests.
- Get legal advice on the terms, privacy and takedown pages.
