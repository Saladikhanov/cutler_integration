---
description: "Task list for the customer reviews feature"
---

# Tasks: Customer reviews on the home page

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/sync-job.md](contracts/sync-job.md), [ui-plan-reviews.md](ui-plan-reviews.md), [quickstart.md](quickstart.md), constitution v1.5.0

**Tests**: Included, because the plan requires them (parsing, filtering, merge and cap, brake, tag mapping, minimum and switch, reduced motion, pause).

**Organization**: By user story. The plan drops spec User Story 2 (link to Google). US1 = visitors see the reviews; US3 = the owner controls and refreshes them (the sync job). Each phase ends at a review gate (CLAUDE.md): list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against the spec, then stop.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- Tasks marked **(owner)** are for the business owner and must not be done by guessing.
- Commits follow Conventional Commits 1.0.0.

## Rules that apply to every task

- No comments in any file (rule `cutler/no-comments`); reasons live in the spec, plan and `docs/`.
- Visitor-facing text lives in `messages/uk.json` and `messages/en.json` with identical keys; `tests/unit/no-hardcoded-strings.test.ts` and `tests/unit/messages.test.ts` must pass.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/`.
- Excerpt text is verbatim: never trimmed beyond whitespace, translated or rewritten. No personal data in analytics; no new event.
- Real UI work: use `frontend-design`; audit afterward with `web-design-guidelines` and `vercel-react-best-practices`. While the UI is still changing, run only lint, typecheck and unit tests; run build and e2e when the UI is declared finished.

---

## Phase 1: Setup

- [X] T001 Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` on the starting branch and record the baseline; create a feature branch from main first (`feat/customer-reviews`)
- [X] T002 [P] Read `node_modules/next/dist/docs/01-app/02-guides/caching.md` (or the Cache Components guide in that folder) and `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`

## Phase 2: Foundational (blocks both stories)

- [X] T003 [P] Create `studio/schemas/customerReviews.ts` per [data-model.md](data-model.md): singleton `customerReviews` with `showOnSite` (boolean, default false, editable), `checkedAt` (datetime), `sourceUrl` (url), `ratingValue` (number, validation 1 to 5), `reviewCount` (number, integer, at least 1), `excerpts[]` (array, at most 10; each: `author` string optional, `date` date, `text` text, `lang` string `uk` or `en`, `hidden` boolean default false editable). Every field except `showOnSite` and `hidden` is `readOnly`. Add a preview showing author and date
- [X] T004 Register it in `studio/schemas/index.ts` (schemaTypes and `singletonTypes`)
- [X] T005 [P] Add `reviews: "reviews"` to `src/lib/sanity/tags.ts`; in `src/lib/sanity/revalidate-tags.ts` map `customerReviews` to `[TAGS.reviews]`; extend the existing revalidate-tags unit test in `tests/unit/` with that case
- [X] T006 Add the `CustomerReviews` type and `getCustomerReviews()` to `src/lib/sanity/queries.ts` as a `'use cache'` function with `cacheTag(TAGS.reviews)` and `cacheLife("days")`, returning `null` when the document is absent; the query selects `showOnSite, ratingValue, reviewCount, excerpts[hidden != true]{ _key, author, date, text, lang }`
- [X] T007 [P] Add the `Reviews` namespace to `messages/uk.json` and `messages/en.json` with identical keys: `title`, `summary` (ICU plural of `{count}` customer reviews of CUTLER), `ratingLabel` (screen-reader text "{rating} out of 5"), `groupLabel`, `previous`, `next`, `pause`, `play`, `counter` ("Review {index} of {count}"). Real Ukrainian and English copy, sentence case, no branch or city

**Checkpoint**: lint, typecheck, unit tests pass.

---

## Phase 3: User Story 1 - See that real customers rate the shop (P1) 🎯 MVP

**Goal**: the home page shows the true rating, the count and a rotating row of verbatim 5-star excerpts, only when the owner has switched it on and at least 3 excerpts are visible.

**Independent test**: with a hand-made `customerReviews` document in the Studio (`showOnSite` on, 4 excerpts), `/` and `/en` show the section; with the switch off, or fewer than 3 visible excerpts, nothing renders.

- [X] T008 [P] [US1] Write `tests/unit/reviews-section.test.ts` for a pure `visibleReviews(doc)` helper in `src/lib/reviews.ts`: returns `null` when the document is missing, `showOnSite` is not true, or fewer than 3 excerpts remain (constant `MIN_VISIBLE = 3`); otherwise returns the excerpts unchanged
- [X] T009 [US1] Implement `src/lib/reviews.ts` (`MIN_VISIBLE`, `visibleReviews`) until T008 passes
- [X] T010 [P] [US1] Create `src/components/ReviewCard.tsx` (server component): quote text with `lang` attribute, first name (omitted when empty) and month and year via `Intl.DateTimeFormat(locale, { month: "long", year: "numeric" })`, flat surface fill, no border or radius, equal height with text clamped to six lines by CSS only (full text stays in the HTML), per [ui-plan-reviews.md](ui-plan-reviews.md)
- [X] T011 [US1] Changed from the plan: `SwipeRow` is not touched; a new `src/components/ReviewsRow.tsx` holds the row (scroll by card width, so 2 and 3 cards per view work), because `SwipeRow` centres one card and stores a link return position
- [X] T012 [US1] Create `src/components/ReviewsSection.tsx` (server component): `getCustomerReviews()`, `visibleReviews`, return `null` when hidden; left column with the title and the summary (rating as a very large figure formatted with `Intl.NumberFormat(locale, { minimumFractionDigits: 1 })`, count line, square star marks in ink, screen-reader `ratingLabel`); right column with `SwipeRow` (reviews namespace, controls on touch) holding the cards; same `beat` rhythm and 1/3 + 2/3 grid as `BarberList`; card widths 85% on phones, half on `sm`, a third on `lg`
- [X] T013 [US1] Render `<ReviewsSection />` in `src/app/[locale]/page.tsx` after `<BarberList variant="home" />` and before `<ContactSection />`
- [ ] T014 [P] [US1] Add `tests/e2e/reviews.spec.ts`: against a stubbed document (or the dataset used by other e2e tests) check the section on `/` and `/en`, localized labels, `lang` attributes, hidden when switch off, hidden below 3, all excerpts present with scripts disabled, no cookies and no request to a new origin

**Checkpoint (review gate)**: lint, typecheck, unit tests. Show the user the section on the dev server in both themes and both locales before the rotation work.

---

## Phase 4: User Story 1b - Automatic rotation (P1)

**Goal**: the row advances by itself without harming accessibility (research D6).

- [X] T015 [P] [US1] Write `tests/unit/autoplay.test.ts` for a pure `nextIndex(index, count)` that wraps to 0 after the last card, in `src/lib/reviews.ts`
- [X] T016 [US1] Add optional `autoplay` (interval 6000 ms) to `src/components/SwipeRow.tsx`: advance one card with the existing `go`, wrapping with `nextIndex`; stop for good on first pointer, touch, wheel, key press or focus inside the row; pause while the row is off screen (IntersectionObserver) or `document.hidden`; never start with `prefers-reduced-motion: reduce` (and use instant scroll then); expose a pause/play button (44px, `aria-pressed`, labels `pause` and `play`) rendered only when autoplay can run; no `aria-live`
- [X] T017 [US1] Turn `autoplay` on for the reviews row in `src/components/ReviewsSection.tsx`
- [ ] T018 [P] [US1] Extend `tests/e2e/reviews.spec.ts`: row advances without input; pause button stops it; a touch on the row stops it; with reduced motion emulated it never advances and no pause button is present

**Checkpoint (review gate)**: lint, typecheck, tests. Then run the `web-design-guidelines` and `vercel-react-best-practices` audits on the section, fix findings, and only then run `npm run build` and `npm run test:e2e` once the user says the UI is finished.

---

## Phase 5: User Story 3 - Owner keeps the reviews fresh and honest (P2)

**Goal**: a monthly job fills the Studio from EasyWeek; the owner controls what shows.

**Independent test**: [quickstart.md](quickstart.md) steps 1 to 3 and 8.

- [X] T019 [P] [US3] Write `tests/unit/reviews-sync.test.ts` for `scripts/lib/reviews.mjs` (pure): `parseReviews(html)` finds the `application/ld+json` block holding `aggregateRating` and `review` and returns `{ ratingValue, reviewCount, reviews }`, throwing on missing or malformed data (rating outside 1 to 5, non-integer or below-1 count, no reviews); `keepFiveStar` keeps only `ratingValue == 5` with text containing at least one letter; `excerptKey` = first 16 hex of SHA-256 of the unmasked `author + "|" + date + "|" + text`; anonymous (any case "ANONYMOUS") gives an empty author; `maskName(name)` returns the first two letters then `***` (first letter then `***` for names of two letters or fewer, empty for anonymous); `detectLang` gives `uk` for any Cyrillic letter else `en`; `mergeExcerpts(existing, incoming)` de-duplicates by `_key`, keeps an existing excerpt's `hidden`, sorts by `date` descending (ties by `_key`) and keeps at most 10 (`MAX_EXCERPTS = 10`); `brake(previous, next)` is true when the rating is more than 0.3 below the stored one or the count more than 10% below it. Use the real structure seen on https://cutler.easyweek.com.ua/ as a fixture in `tests/fixtures/easyweek-reviews.html` (only the JSON-LD block, no other page content)
- [X] T020 [US3] Implement `scripts/lib/reviews.mjs` until T019 passes
- [X] T021 [US3] Write `scripts/sync-reviews.mjs` per [contracts/sync-job.md](contracts/sync-job.md): load `.env.local` if present; one GET of `EASYWEEK_COMPANY_PAGE` (default https://cutler.easyweek.com.ua/) with user agent `cutler-site-check/1.0 (monthly reviews sync of the CUTLER website)`; read the stored document from the Sanity query API; parse, filter, merge; exit 1 on unreadable or braked data (unless `FORCE=1` for the brake), exit 2 when it could not run; dry run when `SANITY_REVIEWS_TOKEN` is unset (print rating, count and excerpts, write nothing); otherwise `createIfNotExists` with `showOnSite: false` then `patch` set `ratingValue`, `reviewCount`, `checkedAt`, `sourceUrl`, `excerpts` through the Sanity mutate API with `fetch`; never touch `showOnSite`; write only when something changed
- [X] T022 [P] [US3] Add the npm script `"sync:reviews": "node scripts/sync-reviews.mjs"` to `package.json` and nothing new to `.env.example` (`SANITY_AVAILABILITY_TOKEN` is already listed; update its description to mention the reviews job)
- [X] T023 [P] [US3] Create `.github/workflows/reviews-sync.yml`: cron `0 6 1 * *` and `workflow_dispatch`, `permissions: contents: read`, `actions/checkout`, `actions/setup-node` with `.nvmrc` and npm cache, `npm ci`, `npm run sync:reviews` with env `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` (same values as `easyweek-check.yml`) and `SANITY_AVAILABILITY_TOKEN: ${{ secrets.SANITY_AVAILABILITY_TOKEN }}`; no browser install; no comments
- [X] T024 [P] [US3] Write `docs/reviews-sync.md` (how it works, what it reads, the secret, the master switch, hiding an excerpt, the brake and `FORCE=1`, how to turn it off by disabling the workflow, what to do when it fails, the open EasyWeek-terms item); keep the doc self-contained
- [X] T025 [US3] (it saved for real: the local token was set and `showOnSite` stayed false; see the gate report) Run `npm run sync:reviews` as a dry run against the live page, compare its output with the page by eye, and record it in the review-gate report (no token, nothing written)
- [X] T026 [US3] (owner) Confirmed 2026-12-02: masked names and review texts may be shown; the monthly visit and reuse of EasyWeek's review data are fine; the existing `SANITY_AVAILABILITY_TOKEN` is reused. Still open for the owner: who can leave a review at EasyWeek; turn `showOnSite` on in the Studio when happy

**Checkpoint (review gate)**: lint, typecheck, unit tests; quickstart steps 1 to 3, 8 (with the token only after T026).

---

## Phase 5b: Full list (added 2026-12-02)

- [X] T031 [US3] Add `parseApiPage`, `summarize`, `selectExcerpts` (newest 10 visible plus hidden ones, at most 20) to `scripts/lib/reviews.mjs` with tests in `tests/unit/reviews-sync.test.ts`
- [X] T032 [US3] Make `scripts/sync-reviews.mjs` read the full list first and fall back to the page data; raise the Studio array limit to 20 in `studio/schemas/customerReviews.ts`
- [X] T033 [US3] Dry run against the live list (10 excerpts) and with a bad list address (falls back); update `docs/reviews-sync.md`

- [X] T034 [US3] Skip reviews whose text names a city (`PLACE_NAMES` in `scripts/lib/reviews.mjs`), with a test

## Phase 6: Polish and cross-cutting

- [ ] T027 [P] Update the privacy text from spec 004 when it exists: customer first names and texts shown on the home page come from EasyWeek reviews
- [ ] T028 [P] Add the feature to the "Spec Kit" notes in `CLAUDE.md` only if the project instructions list features (one line: reviews from EasyWeek, monthly job, `showOnSite`); skip if no such list exists
- [ ] T029 Run the full set: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run lhci`; compare Lighthouse performance, accessibility and CLS on `/` and `/en` with the baseline from T001 (spec SC-003); report real output
- [ ] T030 Walk [quickstart.md](quickstart.md) end to end, list gaps against the spec, rename the feature folder to `005-customer-reviews` and fix links if the user agrees, then stop at the review gate

## Dependencies and order

- Phase 1, then Phase 2 (blocks everything). Phase 3 needs T003 to T007. Phase 4 needs Phase 3. Phase 5 needs only Phase 2 (T003, T004), so it can run in parallel with Phases 3 and 4 by a second person; T026 gates any live use.
- Within phases: T008 before T009; T011 before T012; T012 before T013; T019 before T020; T020 before T021; T021 before T023 and T025.
- Parallel: T003, T005, T007; T008, T010, T014; T015, T018; T022, T023, T024.

## Strategy

MVP is Phases 1 to 3 with a hand-entered document: visitors see the section before the job exists. Add rotation (Phase 4), then the job (Phase 5). Go live only after T026.
