# 14 — Architecture & Data Model

Source: UniVox PK Project Plan.md → "Architecture and data model"

A single Next.js app serves the pages and the API, and Prisma is its only route to PostgreSQL. This keeps the MVP cheap to host and simple to reason about.

## Layers

- Next.js server-rendered pages + API routes
- Prisma as the only database access layer
- NextAuth for authentication
- Private file storage for evidence uploads (not the database)

## The 21 Prisma models fall into four groups

1. **Identity** — users, sessions, credentials
2. **Reviews** — reviews, revisions (with SHA-256 hashes), confirmations, flags, evidence
3. **Academics** — universities, departments, courses, instructors
4. **Ranking** — fees, scholarships, scores, budget tiers

## Current state

- Authentication: done
- 15-model Prisma schema: done
- Needs six more models for departments, courses and moderation

## Access control

Middleware guards the dashboard and profile routes. NextAuth handles the three sign-in methods.
