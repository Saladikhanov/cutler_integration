# Feature Specification: Customer reviews on the home page

**Feature Branch**: to be created from main (current branch `fix/back-nav-flash` is unrelated)
**Created**: 2026-12-02
**Status**: Draft, clarified 2026-12-02 (source changed from Google to EasyWeek; folder name kept)
**Input**: Google reviews section on the home page: show the shop's real Google reviews (rating, review count, selected review excerpts) in both locales (uk default, en), with a link to the Google listing. Reviews must be real, never invented. Data source and Google service use need owner approval. No personal data to analytics, no cookies, no third-party embeds preferred, fits the "sign, up close" design direction.

## Decisions (user, 2026-12-02)
- Source changed from Google to **EasyWeek**: the public company page already carries an overall rating, a review count and the 5 latest reviews in its structured data (checked: 5.0 from 109 reviews, five reviews with first name, date, stars, text). No API key, no Google Cloud project, no cost.
- The section shows the **overall CUTLER brand** reviews. Copy never mentions a branch or city.
- Only 5-star reviews are shown as excerpts; the rating and count are the true overall figures.
- A monthly GitHub Action stores them in the CMS (at most 5 excerpts), reusing the existing Sanity token and EasyWeek check pattern.
- References to "Google" below that conflict with this are superseded: the link goes to the EasyWeek company page (or is dropped if the plan finds nothing suitable), and no Google terms apply.

## Plan overrides (2026-12-02, see plan.md and research.md)
- User Story 2 and FR-004, FR-008 are dropped: there is no suitable page to link to and no new analytics event.
- FR-018: EasyWeek lists only its latest 5, so a review deleted there cannot be detected; the owner hides it.
- FR-009 minimum is 3 visible excerpts; the cap is 10 (user, 2026-12-02), not 5.
- New FR-020: a Studio switch (`showOnSite`, off by default) turns the whole section on or off; only the owner changes it.

## Owner decisions (2026-12-02)
- Names are masked before they are stored: the first two letters of the first name, then `***` (a one or two letter name keeps its first letter, then `***`). Full names are never stored or shown. Review texts are shown in full.
- An automated monthly visit to the EasyWeek page is fine; reuse of EasyWeek's review data is fine (owner's own account).
- The existing Sanity token used for barber availability is reused (secret `SANITY_AVAILABILITY_TOKEN`); no new secret.

## Source change (2026-12-02, owner agreed)
- The job reads EasyWeek's full public reviews list (all pages, about 11 requests a month, 1 second apart), the same list the public reviews page shows, and keeps the newest 10 5-star reviews that have text. The page data (latest 5 only) is the fallback when the list cannot be read.
- Because every run sees the whole list, FR-018's accumulation is no longer needed in the normal path, and a review removed at EasyWeek disappears from the site on the next run. Only first name, date, text and stars are taken from each entry; booking ids and surnames are dropped.
- The rating is the average of all stars rounded to one decimal; the count is the list's total. The Studio keeps at most 20 entries: the newest 10 visible plus any the owner hid.
- Reviews whose text names a city (Pavlohrad or Dnipro, in Ukrainian, Russian or Latin spelling, any case) are skipped by the job and never stored, so the section never mentions a location (owner decision 2026-12-02). Other reviews are verbatim; the owner hides any other that should not show.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See that real customers rate the shop (Priority: P1)

A first-time visitor scrolling the home page reaches a reviews section showing the shop's overall Google rating, the number of reviews and a few short real review excerpts, so they trust the shop before booking.

**Why this priority**: Social proof next to the booking CTA is the whole value of the feature.

**Independent Test**: Open `/` and `/en`; the section shows rating, count and at least one excerpt, all in the page HTML without scripts, with a booking CTA still reachable nearby.

**Acceptance Scenarios**:

1. **Given** the owner has approved reviews, **When** a visitor opens the home page, **Then** the section shows the rating, the review count and the approved excerpts.
2. **Given** the visitor is on `/en`, **When** the section renders, **Then** all interface text is English and each excerpt is shown in its original language, marked as the author's own words.
3. **Given** a phone-width screen, **When** the section renders, **Then** it is fully usable by touch with no hover-only state and causes no layout shift.

---

### User Story 2 - Read more on Google (Priority: P2)

A visitor who wants more proof follows a link from the section to the shop's Google listing, where they can read all reviews or leave their own.

**Why this priority**: It lets visitors verify the reviews are real, which is what makes the section credible.

**Independent Test**: The link opens the shop's Google reviews page in a new context; the page behind it is unaffected.

**Acceptance Scenarios**:

1. **Given** the section is shown, **When** the visitor activates "Read all reviews on Google", **Then** the shop's Google listing opens.
2. **Given** keyboard-only use, **When** tabbing through the section, **Then** the link is reachable with a visible focus outline.

---

### User Story 3 - Owner keeps the reviews fresh and honest (Priority: P2)

The owner can choose which reviews appear and update the rating and count without a developer, and nothing appears that the owner has not approved.

**Why this priority**: Constitution V forbids invented content; a stale or unapproved review is a trust and legal risk.

**Independent Test**: Change the shown reviews in the CMS and the home page reflects it after publishing, in both locales.

**Acceptance Scenarios**:

1. **Given** the owner publishes a change to the review content, **When** the site refreshes, **Then** the home page shows the new content without a rebuild by a developer.
2. **Given** no approved reviews exist, **When** the home page renders, **Then** the section is not shown at all (no empty box, no placeholder reviews).

### Edge Cases

- No reviews, or fewer than the section's minimum: the section is hidden.
- Review text is very long: it is shortened on a word boundary with a visible link to the full review on Google; the text is never altered.
- Review is in a language other than the page language: it is shown as written, with the language declared for assistive technology, and not machine-translated.
- Rating or count source is unavailable or out of date: the section shows only what the owner last confirmed, or hides, and never a guessed number.
- A reviewer later deletes or edits their review on Google: the owner can remove the excerpt; the approval workflow makes stale excerpts removable.
- Very low or mixed ratings: the owner decides what to show; the site does not filter on its own, but must show the true overall rating and count.
- Reviewer names are personal data: only what the reviewer made public on Google is shown, and nothing is sent to analytics.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST show a reviews section containing the overall Google rating, the total review count and owner-approved review excerpts.
- **FR-002**: Every figure and excerpt MUST come from the shop's real Google reviews. Nothing may be written, paraphrased or translated by the developer or generated.
- **FR-003**: Each excerpt MUST show the author name as public on Google, the star rating and, where known, the date; excerpts are quoted verbatim in their original language.
- **FR-004**: The section MUST link to the shop's Google listing, labelled in the current locale.
- **FR-005**: The section MUST be present in the HTML delivered on first load, indexable, with no client script needed to read it.
- **FR-006**: The section MUST be complete in both locales: heading, labels, link text and metadata in uk and en; excerpts keep their original language.
- **FR-007**: The section MUST NOT set cookies, load third-party scripts, iframes or images, or contact a third party from the visitor's browser.
- **FR-008**: Clicking the Google link MAY fire an analytics event only after consent, carrying no personal data (no author names or review text).
- **FR-009**: The section MUST be hidden entirely when there is nothing approved to show.
- **FR-010**: The section MUST follow the design direction: sentence-case copy, accent used only as a fill with dark text, both themes meeting WCAG 2.1 AA, touch targets of 44px or more, `prefers-reduced-motion` respected, no hover-only state, no layout shift.
- **FR-011**: Review content MUST be updatable by the owner without code changes, and refresh on the live site after publishing.
- **FR-012**: Structured review data (star rating markup) is omitted unless the plan confirms Google's guidelines allow it for a business's own site.
- **FR-013**: A scheduled monthly job (GitHub Actions, also runnable by hand) fetches the shop's Google rating, review count and reviews and stores them in the CMS, with no other manual step; the site refreshes after the CMS publishes.
- **FR-014**: Only 5-star reviews are shown as excerpts. The overall rating and total count shown are always the true figures for all reviews.
- **FR-015**: Excerpts are laid out like the barbers row (swipe row, same card rhythm), and rotate automatically.
- **FR-016**: Automatic rotation MUST be pausable and stop on focus, touch or hover; with `prefers-reduced-motion` it MUST NOT auto-advance; all excerpts stay reachable by swipe and keyboard, and are all present in the HTML.
- **FR-017**: A failed monthly fetch MUST leave the previously published content untouched and MUST notify the developer; the site never shows a partial or empty result because of a failed run.
- **FR-018**: The CMS holds at most 10 excerpts, all 5-star. Each monthly run adds new 5-star reviews (deduplicated) and, when over 5, drops the oldest; a review Google no longer returns, or the owner hid, is not shown. Fewer than 5 is fine. [Plan to verify against Google's caching and retention terms.]
- **FR-019**: The owner can hide any individual excerpt in the CMS without a developer.

### Key Entities

- **Review summary**: overall rating, total review count, Google listing URL, date last confirmed by the owner.
- **Review excerpt**: author display name, star rating, verbatim text, original language, date, link to the review on Google, a shown/hidden flag controlled by the owner.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor can see the rating, the count and at least one real review within one scroll of the section heading, on a 360px-wide phone and on desktop.
- **SC-002**: 100% of displayed excerpts match the text on Google word for word, verified by the owner before launch.
- **SC-003**: The home page's Lighthouse performance and accessibility scores, and layout shift, do not drop against the values before the feature.
- **SC-004**: The section adds no cookies, no third-party requests and no new consent requirement, confirmed in a network and storage check on both locales.
- **SC-005**: The owner can change which reviews are shown and see it live without developer help in under 10 minutes.

## Assumptions

- Monthly automatic fetch uses the Google Places API through a scheduled GitHub Actions job (owner's decision, 2026-12-02). The Google Cloud project, billing and API key belong to the owner (Constitution IX); the key lives only in repository secrets, never committed. This is a paid-capable service and needs owner approval before creation.
- The Places API returns only a handful of reviews (about 5, Google's choice of "most relevant") per call and cannot filter by stars, so "5-star only" can yield zero to five excerpts per fetch; FR-018 accumulates them over weeks, capped at 10. The minimum shown is a plan decision (hide below it, per FR-009).
- Google Business Profile is owned by the owner (Constitution IX) and has real reviews to show; the listing URL is supplied by the owner and is not invented.
- Google's terms for displaying reviews outside Google products are checked in the plan before any automated pull is chosen; until then, owner-approved verbatim excerpts stored in the CMS are the safe default, with the rating and count entered by the owner.
- Showing reviewer names that are public on Google is acceptable under the privacy policy (spec 004 is updated if a new data source is added).
- The section sits on the home page only, between existing sections, and does not replace the booking CTA.

## Open Questions

Resolved 2026-12-02: data source = monthly GitHub Action fetch; layout = barbers-style row, 5-star only, automatic rotation.

For the plan to settle (not blockers for the spec):
1. Do Google's Places terms allow storing and re-displaying reviews beyond a fetch? If not, FR-018 shrinks to showing only what the latest fetch returned.
2. Decided: the job writes to the CMS (needs a CMS write token in repository secrets, scoped to review content only). The plan defines the schema and the publish and refresh step.
3. Minimum number of excerpts before the section appears; how many show at once.
4. Needed from the owner: Google listing URL, approval to create the Google Cloud project with billing and the API key, approval to show reviewer names.

## Out of Scope

Replying to reviews, collecting new reviews, other review sites, review schema if the policy check says no, a custom review database, showing reviews below 5 stars.

## Open Questions added 2026-12-02
- Does the owner agree to show EasyWeek customers' first names and review texts on the site, and confirm the reviews may be shown for the brand?
- Do EasyWeek's terms allow reusing its review data on the owner's own site? The plan checks, as it did for the daily check.
- Section copy refers to CUTLER customers only, with no branch or city; exact uk and en copy is for the plan.
