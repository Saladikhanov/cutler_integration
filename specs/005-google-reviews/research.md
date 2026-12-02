# Research: Customer reviews

## D1b. Source upgrade: EasyWeek's public reviews list (2026-12-02)
Checked: the company page's "See all" button opens `/reviews`, which loads `/api/website/company/cutler/reviews?page=N&limit=10` with no login (HTTP 200 on a plain GET). 11 pages, 109 reviews; 108 are 5-star and 23 of those have text. Each review is tied to a booking (the page labels it "Verified"), which makes fake reviews unlikely. It is not a documented API, so it may change; the job validates the shape, the total and the stars, and on any failure falls back to the page data (D1) or fails without writing. Constitution IV: verified public, owner agreed.

## D1. Source: EasyWeek company page structured data
**Checked 2026-12-02** with a plain GET of https://cutler.easyweek.com.ua/ (identified user agent): the HTML holds an `application/ld+json` `Organization` block with `aggregateRating` (5, 109 reviews) and `review[]` of 5 items, each with `author.name`, `datePublished`, `reviewBody`, `reviewRating.ratingValue`. Currently four are 5-star and one 4-star. The page lists the latest 5 only.
- **Decision**: parse that block with a plain fetch; no browser, no key, no cost.
- **Why**: structured data is more stable than visible layout; one request a week.
- **Rejected**: Google Places API (paid-capable, owner's Cloud project, key); scraping Google Maps (against its terms, blocked on CI); Playwright on the widget (heavier, not needed).
- **Open**: EasyWeek's terms on reusing review data are unread, and the data may cover all branches (accepted: overall brand reviews). Owner must confirm before scheduling. If the layout changes the job fails loudly and writes nothing.

## D2. Where it is stored: Sanity singleton `customerReviews`
Same pattern as `barberAvailability`. A write token with Editor rights is a repository secret. The owner can hide a single excerpt; the job never overwrites that choice. Alternative (committed JSON) rejected: needs a PR and redeploy for every refresh.

## D3. Which reviews and how many
Keep only `ratingValue == 5` with readable text; the list is capped at 10 (a constant), newest by `datePublished` kept. Because EasyWeek shows only its latest 5 and the shop gets a few reviews a month, a monthly run misses nothing unless more than 5 new reviews arrive in one month (about 2 a month so far); the owner can start the job by hand, and the pool fills up to 10 over a few weeks; old 5-star reviews are kept across runs (spec FR-018). A review deleted at EasyWeek cannot be detected; the owner hides it. The overall rating and count are always shown as published, not filtered. Names are masked before storage (first two letters, then `***`; owner decision 2026-12-02). Authors named "ANONYMOUS" (any case) are shown without a name. Reviews whose text has no letters are skipped.

## D4. Refresh path
The job writes the published document id, so the existing Sanity webhook (`/api/revalidate`) fires; `customerReviews` maps to a new `reviews` cache tag. The query also has `cacheLife("days")` as a fallback if the webhook is missing.

## D0. Schedule
Once a month (owner decision 2026-12-02), plus a manual start from the Actions tab.

## D5. Master switch and minimum
`showOnSite` (default off) lets the owner turn the section on or off without a developer, and means the first sync can fill the Studio before anything is public. The section also needs at least 3 visible excerpts (spec FR-009); a single rotating card looks broken, and the true rating alone is not enough proof. A constant, easy to change.

## D6. Auto rotation without breaking accessibility
- Rotates every 6 seconds, one card at a time, wrapping to the start.
- A visible pause/play button (44px) satisfies WCAG 2.2.2; rotation also stops permanently on first touch, scroll, focus inside the row or key press, and when the row is off screen or the tab is hidden.
- With `prefers-reduced-motion: reduce` there is no auto-advance and the pause button is not rendered, since nothing moves.
- Scripts off: no rotation; the row scrolls natively and all text is in the HTML.
- Row announces nothing on change (no `aria-live`), so screen readers are not interrupted.

## D7. No structured review markup
Self-served review/rating markup is not eligible for rich results and risks a manual action; the section emits none (spec FR-012). Revisit only with Google's current guidance.

## D8. No outbound link, no analytics event
There is no suitable page to link to (EasyWeek's page is the booking page), so the "read more" link in the original spec is dropped. No new analytics event.

## D9. Language of an excerpt
Detected from the text: any Cyrillic letter gives `uk`, otherwise `en`; used only for the `lang` attribute (pronunciation, hyphenation). The text is never changed.

## D10. Protection against fake or hostile reviews
- Excerpts: only 5-star text is ever stored, so a bad review cannot reach the page as a quote. The owner can hide any excerpt (Studio), and the job never un-hides it.
- Summary figures are the true overall numbers, so a flood of fake low ratings would show. A brake stops that from flowing in unseen: the job writes nothing and fails (exit 1, GitHub emails the owner) when the rating drops by more than 0.3 from the stored value or the count falls by more than 10%. The owner then checks EasyWeek, removes the fake review there, and approves the new figures by re-running the job with `FORCE=1`, or by editing the Studio fields.
- Who can review at EasyWeek (only customers who booked, or anyone) is unverified; the owner should check, because it decides how likely fakes are.
