# 03 — Trust & Verification

Source: UniVox PK Project Plan.md → "Trust and verification"

A review counts only if its author is a verified student of that university. Four layers build on each other.

## 1. Verified affiliation

The reviewer proves enrolment through a **university email address**, or a **student card or fee voucher checked by a moderator**.

- Reviews show a "Verified student" badge and a **pseudonym**
- The real identity stays private

## 2. Evidence

- Photos or documents are optional and earn an "Evidence attached" badge
- Uploads are stored **privately** and **stripped of metadata**

## 3. Peer confirmation and flags

- Verified students of the same university can confirm or flag a review
- **Three confirmations** mark it "Community confirmed"
- Flags go to the moderator queue

## 4. Credibility score

- A simple, visible tier based on confirmed reviews and upheld flags
- Badge first; does not weight ratings until there is enough data to justify it

## Tamper evidence, not blockchain

Each review revision stores a **SHA-256 hash** of its content and a timestamp. Edits create a **new revision** rather than overwriting the old one. Auditable history at no extra cost — describe it that way on the site.

## Rules that limit abuse

- One review per student per university per academic year
- No average score is shown until a university has at least **5 verified reviews**
- Staff or affiliated accounts cannot review their own institution
