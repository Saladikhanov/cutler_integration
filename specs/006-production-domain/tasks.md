---
description: "Task list for the production domain setup feature"
---

# Tasks: Production domain setup (cutler.com.ua)

**Input**: Design documents from `/specs/006-production-domain/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/seo-surface.md](contracts/seo-surface.md), [quickstart.md](quickstart.md)

**Tests**: Included, because the plan requires them (address helper, alternates, sitemap and robots output, head links on every page type, 404 behaviour).

**Organization**: Grouped by user story. Each phase ends at a review gate (CLAUDE.md): list changed files, run lint, typecheck, format check, tests and build, report the real results, list gaps against the spec, then stop. While a UI is changing the cheaper checks are enough, but this feature has no UI, so run the full set at each gate.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 (canonical and alternates), US2 (sitemap and robots), US3 (launch checklist)
- Tasks marked **(owner)** need the owner's approval or his account and must not be done by the developer alone. Tasks marked **(manual)** are done outside the code.
- Commits follow Conventional Commits 1.0.0.

## Path Conventions

Single Next.js app in `src/`, tests in `tests/`, docs in `docs/`, as in the plan.

## Rules that apply to every task

- No comments of any kind in source, test or config files (`cutler/no-comments`). Reasons live in the spec, plan and docs.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (this version has breaking changes).
- No new dependency, service, page or visible text. If visible text is ever needed, it goes in both `messages/uk.json` and `messages/en.json`.
- Do not invent registrar names, DNS values or registrant details; record them as open questions.
- Do not deploy, change DNS or touch business-owned accounts without the owner's approval.

---

## Phase 1: Setup

**Purpose**: confirm the baseline and read the guides, so later failures are attributable.

- [X] T001 Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and `npm run build` on a clean `main` and record the results as the baseline
- [X] T002 [P] Read `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md` (sections `metadataBase` and `alternates`), `.../03-file-conventions/01-metadata/sitemap.md` and `.../robots.md`
- [X] T003 Create a branch from `main` for this feature (for example `feat/production-domain`); no branch exists yet

---

## Phase 2: Foundational (blocks every user story)

**Purpose**: the one place that knows the site address and builds page addresses.

- [X] T004 [P] Write failing unit tests in `tests/unit/site-url.test.ts` for the helper described in T005: default `https://cutler.com.ua` when `NEXT_PUBLIC_SITE_URL` is unset or empty; trimming; `https://` added when the scheme is missing; trailing slash and surrounding spaces removed so no double slashes appear; `localizedPath` gives `/` and `/en`, `/privacy` and `/en/privacy`, `/barbers/<slug>` and `/en/barbers/<slug>`; `pageAlternates("en", ["privacy"])` returns canonical `/en/privacy` and languages `uk` `/privacy`, `en` `/en/privacy`, `x-default` `/privacy`
- [X] T005 Create `src/lib/seo/site.ts` exporting `getSiteUrl()`, `localizedPath(locale, rest)` and `pageAlternates(locale, rest)`, using `routing` from `src/i18n/routing.ts` for the locales and the default locale; make T004 pass
- [X] T006 [P] Update the description of `NEXT_PUBLIC_SITE_URL` in `.env.example`: production value `https://cutler.com.ua`, which is also the default when unset; use the `vercel.app` address only while the domain does not yet point at the deployment; no real value committed (FR-009). Before the US1 code is deployed, the domain must answer over a secure connection (`docs/domain-launch.md` steps 3 to 6), or `NEXT_PUBLIC_SITE_URL` must be set to the `vercel.app` address in Vercel Production until it does (analysis F1)

**Checkpoint (review gate)**: report changed files and results; stop.

---

## Phase 3: User Story 1 - One address per page, with its other-language twin (Priority: P1)

**Goal**: every public page, in both languages, declares its own canonical, the `uk` and `en` alternates and `x-default`, all from the site address, in server-rendered HTML.

**Independent Test**: fetch each public page in both languages without scripts and check the four links in [contracts/seo-surface.md](contracts/seo-surface.md); change the site address and see them follow.

### Tests for User Story 1

- [X] T007 [P] [US1] Write `tests/e2e/seo.spec.ts` with a test for each of `/`, `/en`, `/privacy`, `/en/privacy`: the expected host is read from `getSiteUrl()` (so a local `NEXT_PUBLIC_SITE_URL` does not break the test), canonical equals the page's own address on that host, `hreflang` `uk`, `en` and `x-default` are present, and no link mentions another host; add a unit test in `tests/unit/site-url.test.ts` that a complete barber gets alternates and an incomplete one gets none (so SC-001 does not rest on the Studio's content); add `/barbers` and `/en/barbers` and one barber page in each language, each skipped with a stated reason when the Studio has no complete barber
- [X] T008 [P] [US1] In `tests/e2e/seo.spec.ts` add tests for `/nope`, `/en/nope` and `/barbers/_none`: status 404, `<meta name="robots" content="noindex">` present, and no canonical or alternate links (FR-008)

### Implementation for User Story 1

- [X] T009 [US1] In `src/app/[locale]/layout.tsx` add `metadataBase: getSiteUrl()` to the exported `metadata`
- [X] T010 [US1] In `src/app/[locale]/page.tsx` add `generateMetadata` returning `alternates: pageAlternates(locale)`, with the locale from `getLocale()`
- [X] T011 [P] [US1] In `src/app/[locale]/privacy/page.tsx` extend the existing `generateMetadata` with `alternates: pageAlternates(locale, ["privacy"])`
- [X] T012 [P] [US1] In `src/app/[locale]/barbers/page.tsx` add `generateMetadata` returning `alternates: pageAlternates(locale, ["barbers"])`
- [X] T013 [US1] In `src/app/[locale]/barbers/[slug]/page.tsx` extend the existing `generateMetadata` with `alternates: pageAlternates(locale, ["barbers", slug])` only when `isBarberComplete(barber)` is true; keep the existing `robots` noindex for incomplete barbers and set no alternates for them (research D5)
- [X] T014 [US1] Run `npm run build` and `npm run test:e2e -- seo.spec.ts`; confirm T007 and T008 pass, and that building with `NEXT_PUBLIC_SITE_URL` set to another host changes every address (spec scenario 3 and edge case); report the real output

**Checkpoint (review gate)**: US1 works on its own on the current deployment, before the domain is connected. Report changed files, results and gaps against FR-001 to FR-003, FR-005 (barber rule), FR-008, FR-009, FR-013; stop.

---

## Phase 4: User Story 2 - Crawlers find a sitemap and are not blocked (Priority: P2)

**Goal**: `/robots.txt` and `/sitemap.xml` exist, list only canonical indexable pages with both languages, and follow CMS changes.

**Independent Test**: fetch both from the running site and check that every listed address answers 200 in the right language and that an incomplete barber is absent.

### Tests for User Story 2

- [X] T015 [P] [US2] Write `tests/unit/seo-routes.test.ts` with the CMS read mocked: `robots()` returns allow `/`, disallow `/api/` and a full-address sitemap link built from the site address; `sitemap()` lists home and privacy always; with no barbers it lists no barbers page and no barber entries; with one complete and one incomplete barber it lists the barbers page and only the complete one; each entry's `url` is the Ukrainian address and its `alternates.languages` has `uk` and `en`; no entry has `lastModified`; when the CMS read throws, the fixed pages are still returned (FR-007)
- [X] T016 [P] [US2] In `tests/e2e/seo.spec.ts` add tests: `/robots.txt` text matches [contracts/seo-surface.md](contracts/seo-surface.md); `/sitemap.xml` parses, every `<loc>` and `xhtml:link` path (mapped onto the local base URL) answers 200, and no address in either file mentions a host other than `cutler.com.ua`

### Implementation for User Story 2

- [X] T017 [US2] Create `src/app/robots.ts` returning rules `{ userAgent: "*", allow: "/", disallow: "/api/" }` and `sitemap` as the full `/sitemap.xml` address from `getSiteUrl()`
- [X] T018 [US2] Create `src/app/sitemap.ts`: read barbers through `getBarbers()` from `src/lib/sanity/queries.ts`, keep those for which `isBarberComplete` (from `src/lib/sanity/barber-content.ts`) is true, build entries from `localizedPath` and `getSiteUrl()` per the plan (D4, D5); catch a failed read and fall back to the fixed pages; make T015 pass
- [X] T019 [US2] Run `npm run build` and `npm run test:e2e -- seo.spec.ts`; confirm that the sitemap handler can read the cached barber query under Cache Components (research D4 "to check at build") and that it refreshes when `revalidateTag("barber", { expire: 0 })` runs (the sitemap reads `getBarbers()`, tagged `barber`, which the webhook already revalidates; verify by changing a barber, calling the revalidate route locally and re-fetching `/sitemap.xml`; if it does not refresh, record what must change); report the real output
- [X] T020 [US2] Check what Vercel sends for non-production deployments (research D6): after the code is deployed, `curl -sI` a preview deployment for `x-robots-tag: noindex`, or record that no preview deployments exist (001 T011 deploys only the production branch); if the header is missing, add a rule in `next.config.ts` that sends `X-Robots-Tag: noindex` when the Vercel environment is not production, with a unit test, and re-check (FR-008a). **(manual)** needs a deployment. Result 2026-12-03: a preview deployment (PR 28) answers every path with `x-robots-tag: noindex` and sits behind Vercel's login, so no rule of our own was added

**Checkpoint (review gate)**: report changed files, results and gaps against FR-004 to FR-007, FR-008a, FR-012; stop.

---

## Phase 5: User Story 3 - A launch checklist the owner and developer can follow (Priority: P2)

**Goal**: one ordered document says what to do at nic.ua, Vercel, Sanity and Google, who does each step, whether the owner's approval is needed, and how to verify.

**Independent Test**: someone who has not seen the project reads it and can say who does each step and what to check, without asking about the order.

- [X] T021 [US3] Write `docs/domain-launch.md`, in this order, each step with who does it (owner or developer), whether the owner's approval is needed, and how to verify it: (1) confirm in whose name the domain is registered at nic.ua and who holds the account (Open Question 1); (2) send and receive a test email on the company address (the baseline); (3) in Vercel add the bare domain `cutler.com.ua` and `www.cutler.com.ua` to the project, with `www` redirecting permanently to the bare domain; (4) read the records Vercel shows and add only those at nic.ua, never changing the nameservers or existing records (Open Question 2); (5) wait for the domain to answer over a secure connection (`curl -sI https://cutler.com.ua/`); (6) set `NEXT_PUBLIC_SITE_URL=https://cutler.com.ua` in the Vercel production environment and redeploy; (7) add the domain to the Sanity project's allowed origins and point the publish webhook at `https://cutler.com.ua/api/revalidate`, then publish a test change; (8) Search Console: add and verify the property, submit `https://cutler.com.ua/sitemap.xml`; (9) add the domain to the analytics property's data stream (owner's account); (10) update the website address on the Business Profile; (11) repeat the email test; (12) run the live checks from [quickstart.md](quickstart.md); (13) after 14 and 30 days check SC-004 and SC-005. State that the old `cutler-integration.vercel.app` address stays up with no redirect. Use no real DNS value, registrar login or secret (FR-010, FR-010a, FR-011)
- [X] T022 [P] [US3] In `specs/001-cutler-website-mvp/tasks.md` change T110 to point to `docs/domain-launch.md` for the steps and to this spec for the code, and add a note under T107 that the domain is held at nic.ua (no other change to 001)
- [X] T023 [US3] Read `docs/domain-launch.md` as a stranger would and check against spec User Story 3 scenarios 1 to 6 and SC-006; fix gaps

**Checkpoint (review gate)**: report changed files and gaps; the owner reviews the checklist; stop.

---

## Phase 6: Go-live (manual, owner-approved; after Phases 3 to 5 are merged and deployed)

**Purpose**: follow the checklist. Nothing here is done without the owner's approval of that step.

- [X] T024 **(owner)** **(manual)** Settle Open Question 1: confirm the registrant and account holder at nic.ua; if it is the developer, decide how it moves to the owner (001 T113)
- [X] T025 **(owner)** **(manual)** Do steps 2 to 7 of `docs/domain-launch.md` (email baseline, Vercel domain, DNS records at nic.ua, secure connection, site-address variable, Sanity origin and webhook); record the actual records Vercel showed in the owner's private notes, not in the repository Done 2026-12-03 for steps 3 to 7; the email tests (2 and 6) were dropped as optional because the company email is a Gmail address.
- [ ] T026 **(owner)** **(manual)** Do steps 8 to 11 (Search Console, analytics data stream, Business Profile, email test again); this also completes 001 T107 and T110 Steps 8 and 9 (Sanity, Search Console with the sitemap read, 11 pages) done 2026-12-03; steps 10 and 11 (GA4 data stream, Business Profile) remain.
- [X] T027 **(manual)** Run the live checks in [quickstart.md](quickstart.md) "After the domain is connected" and report real results Done 2026-12-03 against `cutler.com.ua` through Vercel's address while some resolvers were still stale.
- [ ] T028 **(manual)** After 14 and 30 days check SC-004 and SC-005 in Search Console and in a `site:cutler.com.ua` search; record the result in this spec's folder

---

## Phase 7: Polish and cross-cutting

- [ ] T029 Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build` and `npm run test:e2e`, and report the real output; confirm the full e2e suite passes unchanged (FR-014: booking, analytics and visuals do not change), and compare with the T001 baseline
- [ ] T030 Check the spec's functional requirements one by one against the code and docs (FR-001 to FR-014, including FR-008a and FR-010a) and list any gap; confirm no comments, no new dependency and no visible text were added
- [ ] T031 Run `/speckit-converge` after the code slices

---

## Dependencies and order

- Phase 1 first. Phase 2 blocks everything. US1 (Phase 3) needs Phase 2 only; US2 (Phase 4) needs Phase 2 and can start after T005, but is easier to review after US1; US3 (Phase 5) needs nothing from the code and can be written any time after Phase 2.
- T009 to T013 all use `src/lib/seo/site.ts` from T005. T011 and T012 touch different files and can run in parallel; T013 touches a different file from T010 to T012 and can run in parallel with them.
- T017 and T018 depend on T005; T018 also depends on the mock shape fixed by T015.
- T020 needs a deployment of the merged code.
- Phase 6 starts only after Phases 3 to 5 are merged and deployed and the owner approves each step.

## Parallel examples

- After T005: T004's tests already exist; T007 and T008 can be written together (same file, so one person), while T006 (`.env.example`) and T021 (docs) are independent.
- US1 implementation: T011 and T012 together.
- US2 tests: T015 and T016 together.
- US3: T022 can run alongside T021.

## Implementation strategy

- **MVP**: Phases 1 to 3 (US1). It fixes the largest problem, the missing canonical and hreflang, on the current deployment with no outside action.
- **Then**: US2 (sitemap and robots), then US3 (checklist), then the go-live phase with the owner.
- Each phase stops at a review gate. No deployment, DNS change or account change happens in Phases 1 to 5.
