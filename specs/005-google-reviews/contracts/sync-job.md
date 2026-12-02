# Contract: monthly sync job

**Trigger**: GitHub Actions cron `0 6 1 * *` (the 1st of each month, 06:00 UTC) and `workflow_dispatch`. `permissions: contents: read`. Needs Node from `.nvmrc`, `npm ci`, no browser.

**Environment**: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` (as the check), `SANITY_AVAILABILITY_TOKEN` (the existing secret, reused; without it the run is a dry run that prints what it would save and writes nothing), optional `EASYWEEK_COMPANY_PAGE`.

**Request**: GETs of the public reviews list `https://cutler.easyweek.com.ua/api/website/company/cutler/reviews?page=N&limit=10` for N from 1 to the last page (at most 30, 1 second apart); if that fails or looks wrong, one GET of the company page (fallback), user agent `cutler-site-check/1.0 (monthly reviews sync of the CUTLER website)`.

**Reads**: the `application/ld+json` block with `@type` `Organization` (or any block holding `aggregateRating` and `review`).

**Exit codes**: 0 saved or nothing to change; 1 the page was read but looked wrong (no rating, no count, no reviews, rating outside 1 to 5); 2 could not run (network, Sanity answered an error, missing project id). On 1 or 2 nothing is written and the previous document stays live; GitHub emails the repository owner when the run fails.

**Brake**: if a document already exists and the new rating is more than 0.3 below the stored one, or the new count is more than 10% below it, exit 1 and write nothing, unless `FORCE=1` is set (research D10).

**Writes** (only with a token and only when something changed): `createIfNotExists` then `patch` on `customerReviews`: `set` rating, count, checkedAt, sourceUrl and the merged `excerpts` array, where an existing excerpt keeps its `hidden` value.

**Switch**: the first run creates the document with `showOnSite: false`; later runs never touch it.

**Never**: changes EasyWeek, stores the page, sends data anywhere else, touches other documents.
