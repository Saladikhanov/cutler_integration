# Quickstart: validating the feature

**Prerequisites**: `nvm use`, `npm install`, `.env.local` with the Sanity project id and dataset (see `.env.example`; add `SANITY_AVAILABILITY_TOKEN` only to save).

1. **Dry run**: `node scripts/sync-reviews.mjs` prints the rating, the count and the excerpts it would keep; exit 0, nothing written. Check the 5 reviews against https://cutler.easyweek.com.ua/ by eye.
2. **Save**: with the token set, run it again; the "Customer reviews" document appears in the Studio with at most 10 excerpts, all 5-star, and the published webhook refreshes the site. Run it a second time: no duplicates, nothing changes.
2b. **Master switch**: after the first save the section is NOT on the site (`showOnSite` is off). Turn it on in the Studio and publish; it appears. Turn it off; it disappears. A later job run leaves the switch as it was.
3. **Owner hide**: in the Studio switch one excerpt's `hidden` on and publish; after the refresh it is gone from `/` and `/en`; run the job again; it stays hidden.
4. **Below the minimum**: hide excerpts until fewer than 3 remain; the section and its heading are gone.
5. **Both locales**: `/` and `/en` show localized title, summary, labels; excerpt text is unchanged and carries `lang`.
6. **Motion**: on a phone-width screen the row advances by itself; pause stops it; touching the row stops it for good; with reduced motion on it never advances; with scripts off all excerpts are in the HTML.
7. **Privacy and speed**: network panel shows no new origin and no cookie; Lighthouse on `/` and `/en` is not lower than before.
8. **Failure**: point `EASYWEEK_COMPANY_PAGE` at a page without the data; exit 1, the Studio document is untouched.
9. **Checks before merge**: lint, typecheck, format:check, test, build (and e2e once the UI is finished).
