# Reviews sync

On the 1st of every month (06:00 UTC) a GitHub Action (`.github/workflows/reviews-sync.yml`) copies the overall rating, the review count and the 5-star
reviews from EasyWeek's public company page into the Studio document "Customer reviews". The home page shows them in a
"Reviews" section. `npm run sync:reviews`, or "Actions, Reviews sync, Run workflow", runs the same thing by hand at any time (for example right after a new good review).

## What it reads and keeps

- EasyWeek's public reviews list, the same one the "See all" page loads: about 11 requests, one second apart, identified as
  `cutler-site-check`. Only first name, date, text and stars are taken; the rating is the average of all stars and the count is the
  list's total. If the list cannot be read, the job falls back to the company page's structured data (the latest 5 reviews only,
  merged with those already saved) and says so in the run summary.
- Only 5-star reviews with text are kept: the newest 10 are shown, plus any you hid (at most 20 stored). A review removed at EasyWeek disappears on the next run. The overall rating and count are the true figures.
- Names are masked before saving: the first two letters then `***` (one letter for very short names). Anonymous reviews have no name.
- Review text is copied unchanged and never translated.

## Turning it on and off

- The Studio switch "Show the reviews section on the website" is off until the owner turns it on. The job never changes it.
  The section also stays hidden while fewer than 3 reviews are visible.
- To keep one review off the site, open it in the Studio and switch on "Hide this review". The job keeps that choice.
- To stop the weekly job, disable the "Reviews sync" workflow in the Actions tab.

## Safety brake

If the rating falls by more than 0.3 or the count by more than 10% since the last run, the job saves nothing and fails (GitHub
emails the repository owner). Check EasyWeek for fake reviews, remove them there, then run again with `FORCE=1`
(`FORCE=1 npm run sync:reviews`), or edit the numbers in the Studio.

## Token

It uses the same secret as the daily check, `SANITY_AVAILABILITY_TOKEN`. Without a token the script only prints what it
would save. With `.env.local` holding the token, a local run really saves; unset the variable for a dry run.

## When it fails

Exit 1: the page was read but looked wrong (layout changed, rating or count missing) or the brake stopped it. Exit 2: it could
not run (network, Sanity error). Nothing is written in either case and the site keeps the last saved reviews.

## Notes for the owner

EasyWeek marks every review "Verified" and ties it to a booking, so fake reviews are unlikely. Reviews whose text names a city (Pavlohrad or Dnipro, any spelling or case; the list is `PLACE_NAMES` in `scripts/lib/reviews.mjs`) are skipped automatically, since the site never names a location. Other texts are shown as written and may mention a barber: hide any that should not show. The reviews list is not a documented EasyWeek API and may change; the job then falls back or fails without writing.
