# Implementation Plan: Production domain setup (cutler.com.ua)

**Branch**: to be created from `main` before implementation | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-production-domain/spec.md`

## Summary

Make the site publish one official address per page. A single site-address helper (default `https://cutler.com.ua`, overridden by `NEXT_PUBLIC_SITE_URL`) feeds Next.js `metadataBase`, per-page `alternates` (canonical plus `uk`, `en` and `x-default`), a generated `sitemap.xml` and a generated `robots.txt`. A written launch checklist in `docs/` covers the manual steps at nic.ua, Vercel, Sanity and Google, with the owner's approval flagged. No new dependency, service, page or visible text. Unknown URLs already return a real 404 with `noindex` (checked live on 2026-12-03), so that part only gains a test.

Live state checked 2026-12-03 on `https://cutler-integration.vercel.app`: `/en` answers 200 with no canonical or alternate links; `/robots.txt` and `/sitemap.xml` answer 404; `/nope`, `/en/nope` and `/barbers/_none` answer 404 and the first carries `<meta name="robots" content="noindex">`.

## Technical Context

**Language/Version**: TypeScript (strict) on Node.js 26 LTS; Next.js 16.4 (App Router, Cache Components), React 19.3, next-intl (unchanged).

**Primary Dependencies**: none new. Uses Next.js's built-in metadata files (`sitemap.ts`, `robots.ts`) and `alternates` metadata ([research.md](research.md) D1 to D4).

**Storage**: N/A. Barber list comes from the existing cached Sanity reads; the sitemap refreshes through the existing tag revalidation.

**Testing**: Vitest for the address helper, path builder, alternates, sitemap and robots output (CMS read mocked); Playwright against a production build for head links on every page type in both locales, the sitemap, robots, and the 404 behaviour; the quickstart's manual checks after the domain is live.

**Target Platform**: Vercel production deployment, served on `cutler.com.ua`, still reachable at `cutler-integration.vercel.app`.

**Project Type**: Web application (the existing single Next.js app).

**Performance Goals**: no change to page weight or timing; metadata is server-rendered into the existing HTML. `sitemap.xml` and `robots.txt` are cached route handlers.

**Constraints**: canonical and alternates in the HTML delivered without scripts; both locales; no secrets; no change to booking, analytics or visuals; domain, DNS, Vercel, Sanity, Google changes only by or with the owner (CLAUDE.md); the company email must not be disturbed by the DNS change.

**Scale/Scope**: 3 page types (home, privacy, barbers list) plus one page per complete barber, each in 2 languages.

## Constitution Check

*Gate: passed before research; re-checked after design (below).*

| Principle | How this plan meets it | Result |
|---|---|---|
| I. Spec-first | Spec 006 reviewed and clarified with the owner before this plan; code follows tasks, one slice per review gate | Pass |
| II. Simplicity | No new dependency, service or abstraction beyond one small helper module; framework conventions only (Complexity Tracking empty) | Pass |
| III. Bilingual | Canonical and alternates exist for both locales on every page; no new visible text | Pass |
| IV. EasyWeek | Untouched | N/A |
| V. No invented content | No content added; the checklist records DNS values and registrant as open, not guessed | Pass |
| VI. Privacy | No analytics or cookie change; the sitemap lists only public pages; `/api/` excluded from crawlers | Pass |
| VII. SEO-first | Directly implements hreflang, canonical, sitemap and crawler rules in server-rendered HTML; incomplete barbers stay out of search | Pass |
| VIII. Design | No UI change | N/A |
| IX. Ownership and secrets | `NEXT_PUBLIC_SITE_URL` is public by nature; no secret added; every account change in the checklist is the owner's or done with his approval; the open registrant question is tracked | Pass, with the open item in spec Open Questions 1 |

**Post-design re-check**: unchanged. Two items depend on outside input and are tracked: the registrant at nic.ua (Open Question 1) and the DNS values shown by Vercel on the day (Open Question 2).

## Decisions (details and sources in [research.md](research.md))

- **D1** One helper `src/lib/seo/site.ts` owns the site address and the locale-aware path builder (the existing `getEquivalentPath` stays as it is; the new builder is for full addresses).
- **D2** The root layout sets `metadataBase`; each page sets its own `alternates` in `generateMetadata` using relative paths, which Next.js resolves against `metadataBase`.
- **D3** `hreflang` values are `uk`, `en` and `x-default` (the Ukrainian page).
- **D4** `sitemap.ts` lists the Ukrainian address as `url` with both languages in `alternates.languages`; `robots.ts` allows all and disallows `/api/`.
- **D5** Incomplete barber pages keep `noindex` and get no alternates and no sitemap entry.
- **D6** Preview deployments: first verify what Vercel already sends; add our own `noindex` rule only if it is missing.
- **D7** The old `vercel.app` address stays up, with canonical pointing to the domain (owner decision); no redirect.
- **D8** No change to the 404 page; a test pins the 404 status and `noindex`.
- **D9** DNS rule: add only the website records at nic.ua; never move the nameservers; test mail before and after.

## Project Structure

### Documentation (this feature)

```text
specs/006-production-domain/
├── spec.md
├── plan.md              # this file
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── seo-surface.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks, not created here
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── sitemap.ts                       # new
│   ├── robots.ts                        # new
│   └── [locale]/
│       ├── layout.tsx                   # metadataBase
│       ├── page.tsx                     # generateMetadata: alternates
│       ├── privacy/page.tsx             # alternates
│       └── barbers/
│           ├── page.tsx                 # generateMetadata: alternates
│           └── [slug]/page.tsx          # alternates when complete
└── lib/seo/site.ts                      # new: site address, page paths, alternates
tests/
├── unit/site-url.test.ts                # new
├── unit/seo-routes.test.ts              # new: sitemap and robots output
└── e2e/seo.spec.ts                      # new: head links, sitemap, robots, 404
docs/domain-launch.md                    # new: ordered launch checklist
.env.example                             # site address description
specs/001-cutler-website-mvp/tasks.md    # T110 points to docs/domain-launch.md
```

**Structure Decision**: the existing single Next.js app; one new helper module and two metadata route files, following the conventions already used by `src/lib/seo/equivalent-path.ts`.

## Slices (each stops at a review gate)

1. **Address helper and tests**: `site.ts`, `metadataBase`, unit tests (spec FR-001, FR-009, FR-012 in part).
2. **Canonical and alternates on every page**: FR-002, FR-003, FR-005 (barber rule), FR-008, plus the head-link e2e test.
3. **Sitemap and robots**: FR-004, FR-005, FR-006, FR-007, plus unit and e2e tests; verify previews (D6, FR-008a).
4. **Launch checklist**: `docs/domain-launch.md`, `.env.example` text, T110 pointer (FR-010, FR-010a, FR-011).
5. **Go-live** (manual, owner-approved, after the checklist is reviewed): follow the checklist; then the quickstart's live checks and Search Console.

## Complexity Tracking

No violations to justify.
