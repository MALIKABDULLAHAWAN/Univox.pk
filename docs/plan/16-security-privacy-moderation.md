# 16 — Security, Privacy & Moderation

Source: UniVox PK Project Plan.md → "Security, privacy and moderation"

The biggest non-technical risk is a university objecting to a review, so moderation and legal groundwork come before launch.

## Legal

Reviews about named institutions carry defamation exposure. Get a lawyer's view on defamation law and the Prevention of Electronic Crimes Act 2016 before launch, and publish terms that separate opinion from factual claims, plus a takedown and appeal process.

## Moderation

Every comment is screened by AI before it appears, and held or flagged reviews enter a human queue with a target response time. Moderators see the evidence; the public sees only the pseudonym.

## Authentication

- bcrypt for passwords, NextAuth for Google and magic links.
- Use short-lived sessions (about 7 days instead of 30) and re-check account status on sensitive actions, since a stateless token cannot be revoked on its own.

## API protection

- Validate every input with Zod
- Rate-limit sign-in, review and upload endpoints
- Set security headers in the Next.js config (Helmet.js is for Express servers and does not apply here)

## Uploads

- Enforce type and size limits
- Scan files
- Store in a private bucket and serve through signed URLs

## Data

- Prisma parameterises queries
- Keep encrypted backups
- Collect only the personal data verification needs
