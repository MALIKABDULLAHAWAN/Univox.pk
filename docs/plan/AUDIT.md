# UniVox PK — Plan Audit

Cross-check of every file in this directory against the master plan `UniVox PK Project Plan.md` (Nov 2, 2026).

**Status legend:**
- ✅ **Faithful** — file matches the master plan section it covers
- ⚠️ **Inferred / flagged** — file contains content that was not explicit in the master plan (noted inline in the file)
- ❌ **Missing** — a master plan section has no dedicated file here

## Section-by-section audit

| Master plan section | File | Status | Notes |
| --- | --- | --- | --- |
| Summary | `README.md` | ✅ | Covered in index |
| Problem and users | `01-problem-users.md` | ✅ | Faithful |
| MVP scope | `02-mvp-scope.md` | ✅ | Faithful |
| Trust and verification | `03-trust-verification.md` | ✅ | Faithful |
| Departments, courses and instructors | `04-departments-courses-instructors.md` | ✅ | Faithful |
| AI review of comments | `05-ai-moderation.md` | ✅ | Faithful |
| Budget-adjusted ranking | `06-budget-ranking.md` | ✅ | Faithful |
| Department ranking and the university score | `06-budget-ranking.md` | ✅ | Faithful |
| Product experience | `07-product-experience.md` | ✅ | Faithful |
| Design theme and visual identity | `08-design-theme.md` | ✅ | Faithful |
| Responsive layout across devices | `09-responsive-layout.md` | ✅ | Faithful |
| Navigation | `10-navigation.md` | ⚠️ | The master plan embeds a "phone navigation · 6 parts" diagram that is not reproduced here; the file captures the rules and bottom-tab-bar text but not the embedded diagram |
| Page specifications | `21-page-specs.md` | ✅ | Faithful |
| Components | `11-components.md` | ✅ | Faithful |
| Motion and animation | `12-motion-animation.md` | ✅ | Faithful |
| Accessibility, themes, right-to-left and low bandwidth | `13-accessibility-rtl-bandwidth.md` | ✅ | Faithful |
| Architecture and data model | `14-architecture-data-model.md` | ⚠️ | Master plan embeds an "architecture · 3 external services, 4 app layers, 4 model groups" diagram; the file names the groups but does not reproduce the diagram. The four model-group names in the file are a reasonable mapping but the master plan only states the count (4 groups), not the exact group names used |
| Tech stack | `15-tech-stack.md` | ✅ | Faithful |
| Security, privacy and moderation | `16-security-privacy-moderation.md` | ✅ | Faithful |
| Quality and performance | `17-quality-performance.md` | ✅ | Faithful |
| Roadmap | `18-roadmap.md` | ⚠️ | Master plan embeds a "roadmap · 4 phases, 3 gates" diagram. Only Phase 0 is described in prose. The file flags that Gates 1–3 exit criteria are inferred and must be defined before use |
| Launch and growth | `19-launch-growth.md` | ✅ | Faithful |
| Risks, open questions and next steps | `20-risks-open-questions.md` | ✅ | Faithful |

## Embedded diagrams not reproduced

The master plan contains embedded (non-text) diagrams that this audit cannot verify against a source image:

1. **Phone navigation · 6 parts** — referenced in "Navigation". Not reproduced in `10-navigation.md`.
2. **Architecture · 3 external services, 4 app layers, 4 model groups** — referenced in "Architecture and data model". Not reproduced in `14-architecture-data-model.md`.
3. **Roadmap · 4 phases, 3 gates** — referenced in "Roadmap". Not reproduced in `18-roadmap.md`.

**Action:** re-create these three diagrams (see next step: replace Mermaid in repo README with `flowchart LR` and `flowchart TD`).

## Inferred content to review before relying on it

| File | Inferred item | Why flagged |
| --- | --- | --- |
| `10-navigation.md` | Top bar detail (phones: logo/search/bell; desktop: inline search, compare, saved, notifications, language, theme, avatar) | Not explicitly in the Navigation text; drawn from general plan context. Confirm or replace with the embedded diagram |
| `14-architecture-data-model.md` | Exact four model-group names (Identity, Reviews, Academics, Ranking) | Master plan states 4 groups but the exact names in the file are a reasonable mapping, not a direct quote |
| `18-roadmap.md` | Gate 1 and Gate 3 exit criteria; Phase 1/2/3 phase boundaries | Only Gate 2 is explicitly named; the rest are inferred from the MVP "Deferred" list |

## Items the master plan mentions that are NOT in this directory

None. Every text section of the master plan has a corresponding file.

## Consistency checks performed

- **Score formula** `S = 0.30C + 0.35R + 0.15H + 0.20I` — present in `06-budget-ranking.md`, matches master plan.
- **University score** `S_U = Σ w_d · S_d, Σ w_d = 1` — present in `06-budget-ranking.md`, matches master plan.
- **Minimum review threshold = 5** — consistent across `03-trust-verification.md`, `04-departments-courses-instructors.md`, `06-budget-ranking.md`, `21-page-specs.md`.
- **Initial JS budget ≈ 200 KB gzipped** — consistent across `07-product-experience.md`, `17-quality-performance.md`.
- **44 px touch target** — consistent across `07-product-experience.md`, `09-responsive-layout.md`.
- **WCAG AA 4.5:1** — consistent across `08-design-theme.md`, `13-accessibility-rtl-bandwidth.md`.
- **Vercel primary / Docker fallback** — `15-tech-stack.md` matches.
- **Next steps** (6 items) — `20-risks-open-questions.md` matches the master plan exactly.

## Verdict

- **21 files** created, each mapped to a master plan section.
- **17 files** are faithful transcriptions of their section.
- **4 files** (`10`, `14`, `18` and the embedded diagrams) contain inferred or diagram-dependent content flagged for review.
- **0 sections** of the master plan are unrepresented.

**Recommended next actions**

1. Re-create the three embedded diagrams (phone navigation, architecture, roadmap) and attach them to `10-navigation.md`, `14-architecture-data-model.md`, and `18-roadmap.md`.
2. Confirm or correct the inferred top-bar detail in `10-navigation.md`.
3. Confirm the four model-group names in `14-architecture-data-model.md`.
4. Define explicit exit criteria for Gates 1 and 3 in `18-roadmap.md`.
