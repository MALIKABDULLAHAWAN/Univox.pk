# UniVox PK

Verified student reviews and a budget-adjusted university ranking for Pakistan.
The full specification is in `UniVox PK Project Plan.md` and `docs/plan/`.

## Run it

Needs Node 22.12 or newer and PostgreSQL 14 or newer.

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
  API --> Files[(Private evidence files)]
```

## Before launch

- **Fees** in the seed have not been checked against official schedules. The site says so on each one.
- **Email verification** prints its link to the server log in development. Production needs an email provider.
- **Uploads** are stored on local disk and rate limits are held in memory. A serverless host needs a private bucket and a shared store.
- **Not built yet:** Urdu interface and right-to-left layout, magic-link sign-in, AI comment screening, instructor pages, theme toggle, Lighthouse CI, end-to-end tests.
- **Next.js 14.2.4** has published security fixes; upgrade to a patched release.
- Get legal advice on the terms, privacy and takedown pages.
