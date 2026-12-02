# Implementation Plan: Customer reviews on the home page

**Branch**: to be created from main | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

## Summary

A monthly GitHub Action reads EasyWeek's full public reviews list (about 11 plain HTTP requests, no browser, no key; the page's structured data is the fallback), computes the true average and count, keeps the newest 10 5-star reviews with text and saves them to a Sanity singleton owned by the shop owner. The home page gets a "Reviews" section between the barbers and the contact section: the true overall rating and count, and a barbers-style swipe row of the stored excerpts that rotates by itself, can be paused, and never moves for visitors who prefer reduced motion. The owner can hide any excerpt in the Studio. A master switch `showOnSite` in the Studio (off by default) controls whether the section appears at all; it also disappears when fewer than 3 visible excerpts exist. Decisions and sources: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript strict on Node.js 26; Next.js 16 App Router with Cache Components, React 19 (as spec 001). The job is an `.mjs` script like `scripts/check-easyweek.mjs`.

**Primary Dependencies**: none new. Reuses `next-intl`, Sanity HTTP API via `fetch` (as the existing check does), Vitest. The Studio gets one new schema type.

**Storage**: Sanity singleton `customerReviews` (owner's project). No database, no files committed. See [data-model.md](data-model.md).

**Testing**: Vitest for parsing, filtering, merge and cap logic and for the revalidation tag mapping; Playwright for hidden-below-minimum, both locales, reduced motion (no auto-advance) and the pause control; manual steps in [quickstart.md](quickstart.md).

**Target Platform**: Phones first, desktop second. Works with scripts off (all excerpts are in the HTML; the row scrolls natively).

**Project Type**: Existing single Next.js web app plus `studio/` and `scripts/`.

**Performance Goals**: Client JS added: only the existing `SwipeRow` plus a small auto-advance behaviour (target at most 1.5 KB gzip). No new request from the browser to any other origin, no new image, no layout shift (fixed card heights per breakpoint). Lighthouse performance, accessibility and CLS on `/` and `/en` not lower than before (spec SC-003).

**Constraints**: no cookies, no third-party request; excerpts are verbatim and never translated; sentence-case copy in `messages/uk.json` and `messages/en.json`; the Action never changes EasyWeek; the schedule is not enabled on the production repository, and the section stays off (`showOnSite` false), until the owner approves (see Gates).

**Scale/Scope**: 1 section, at most 10 excerpts, 1 fetch a week (about 1 request).

## Constitution Check

| Principle | Result |
|---|---|
| I Spec-first | Spec 005 exists and is clarified; this plan follows it. Pass. |
| II Simplicity | No new dependency, service, key or paid product; one Studio type; owner edits stay in the hosted CMS. Pass. |
| III Bilingual | Section copy in both message files; excerpts keep their original language with a `lang` attribute, never machine-translated. Pass. |
| IV EasyWeek | Read-only use of the public company page; never reported as a booking; no assumed API (research D1 states what was checked). Pass, subject to owner approval below. |
| V No invented content | Every figure and quote is copied from EasyWeek unchanged; the job refuses to write on unreadable data. Pass. |
| VI Privacy | First names are shown as published by EasyWeek; no personal data to analytics (no new events); privacy policy in spec 004 must mention the reviews source. Pass with a follow-up. |
| VII SEO, mobile, a11y, fast | Server-rendered text in first HTML; pause control and reduced-motion handled (research D6). Pass. |
| VIII Design system | Tokens only, accent as fill with dark text, 44px targets, no hover-only state; UI plan in [ui-plan-reviews.md](ui-plan-reviews.md). Pass. |
| IX Ownership and secrets | Token is a repository secret; the job needs the owner's approval before it is scheduled. Gate. |

**Gates before the schedule goes live (owner)**: agree to show review texts and masked names (agreed 2026-12-02); agree to an automated monthly visit to the EasyWeek page (as for the daily check); the existing `SANITY_AVAILABILITY_TOKEN` secret is reused (owner confirmed 2026-12-02); names are masked to two letters and `***` before they are stored. EasyWeek's terms on reusing review data are not yet read: **open item, needs the owner to confirm** (research D1).

Re-check after design: unchanged, all pass.

## Project Structure

### Documentation

```text
specs/005-google-reviews/
├── plan.md, research.md, data-model.md, quickstart.md, ui-plan-reviews.md
├── contracts/sync-job.md
└── tasks.md            # next: /speckit-tasks
```

### Source code

```text
.github/workflows/reviews-sync.yml     # monthly + manual
scripts/sync-reviews.mjs               # fetch, validate, merge, write (dry run without token)
scripts/lib/reviews.mjs                # pure: parse JSON-LD, filter, merge, cap
studio/schemas/customerReviews.ts      # singleton; added to schemas/index.ts and singletonTypes
src/lib/sanity/tags.ts, revalidate-tags.ts   # new "reviews" tag and mapping
src/lib/sanity/queries.ts              # getCustomerReviews() ('use cache', tag, cacheLife days)
src/components/ReviewsSection.tsx      # server component, hides itself below the minimum
src/components/ReviewCard.tsx          # server component
src/components/SwipeRow.tsx            # gains optional labels and autoplay (no behaviour change for barbers)
src/app/[locale]/page.tsx              # renders the section after BarberList
messages/uk.json, messages/en.json     # "Reviews" namespace
tests/unit/reviews.test.ts, tests/e2e/reviews.spec.ts
docs/reviews-sync.md                   # how it works, secret, fixing, turning it off
```

**Structure Decision**: follow the existing availability check (script + pure lib + workflow + singleton + tag) so the repository keeps one pattern for "a job writes to the Studio".

## Complexity Tracking

No violations. One shared-component change (`SwipeRow` options) is the smallest way to reuse the barbers' row; a second carousel would duplicate it.
