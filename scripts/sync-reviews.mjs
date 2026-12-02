import { appendFileSync, existsSync } from "node:fs";
import {
  MAX_PAGES,
  brake,
  keepFiveStar,
  mergeExcerpts,
  parseApiPage,
  parseReviews,
  selectExcerpts,
  summarize,
} from "./lib/reviews.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PROJECT = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const COMPANY_PAGE = process.env.EASYWEEK_COMPANY_PAGE ?? "https://cutler.easyweek.com.ua/";
const USER_AGENT = "cutler-site-check/1.0 (weekly reviews sync of the CUTLER website)";
const WRITE_TOKEN = process.env.SANITY_AVAILABILITY_TOKEN;
const FORCE = process.env.FORCE === "1";
const REVIEWS_API =
  process.env.EASYWEEK_REVIEWS_API ??
  "https://cutler.easyweek.com.ua/api/website/company/cutler/reviews";
const DOCUMENT_ID = "customerReviews";

if (!PROJECT) {
  console.error(
    "Set NEXT_PUBLIC_SANITY_PROJECT_ID (see .env.example) or run from the project folder with .env.local.",
  );
  process.exit(2);
}

const lines = [];
function say(line) {
  console.log(line);
  lines.push(line);
}

function finish(code) {
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
  process.exit(code);
}

async function stored() {
  const query = `*[_id == "${DOCUMENT_ID}"][0]{ ratingValue, reviewCount, excerpts[]{ _key, author, date, text, lang, hidden } }`;
  const url = `https://${PROJECT}.api.sanity.io/v2026-01-01/data/query/${DATASET}?query=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sanity answered ${response.status}`);
  return (await response.json()).result;
}

async function page() {
  const response = await fetch(COMPANY_PAGE, { headers: { "user-agent": USER_AGENT } });
  if (!response.ok) throw new Error(`The company page answered ${response.status}`);
  return response.text();
}

async function fullList() {
  const all = [];
  let total = 0;
  for (let number = 1; number <= MAX_PAGES; number++) {
    const response = await fetch(`${REVIEWS_API}?page=${number}&limit=10`, {
      headers: { "user-agent": USER_AGENT },
    });
    if (!response.ok) throw new Error(`The reviews list answered ${response.status}`);
    const { reviews, lastPage, total: pageTotal } = parseApiPage(await response.json());
    all.push(...reviews);
    total = pageTotal;
    if (number >= lastPage) return { reviews: all, total };
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("The reviews list has more pages than expected.");
}

let previous;
try {
  previous = await stored();
} catch (error) {
  say(`Could not read the Studio: ${error.message}`);
  finish(2);
}

let parsed;
let excerpts;
let source = "full list";
try {
  const { reviews, total } = await fullList();
  parsed = { ...summarize(reviews, total), reviews };
  excerpts = selectExcerpts(previous?.excerpts, keepFiveStar(reviews));
} catch (listError) {
  say(`The full list could not be used (${listError.message}); falling back to the page data.`);
  source = "page data (latest 5 only)";
  try {
    parsed = parseReviews(await page());
    excerpts = mergeExcerpts(previous?.excerpts, keepFiveStar(parsed.reviews));
  } catch (error) {
    say(`Could not read the data: ${error.message}`);
    finish(/network|fetch failed|answered/.test(error.message) ? 2 : 1);
  }
}

say(`EasyWeek (${source}): rating ${parsed.ratingValue}, ${parsed.reviewCount} reviews`);
say(`Read ${parsed.reviews.length} reviews, keeping ${excerpts.length} 5-star with text:`);
for (const item of excerpts)
  say(
    `- ${item.date} ${item.author || "(no name)"} [${item.lang}]${item.hidden ? " (hidden)" : ""}: ${item.text.slice(0, 60)}`,
  );

if (!FORCE && brake(previous, parsed)) {
  say(
    `Stopped: the rating or the count fell too far (was ${previous.ratingValue} from ${previous.reviewCount}). Check EasyWeek for fake reviews, then run again with FORCE=1.`,
  );
  finish(1);
}

const unchanged =
  previous &&
  previous.ratingValue === parsed.ratingValue &&
  previous.reviewCount === parsed.reviewCount &&
  JSON.stringify(previous.excerpts ?? []) === JSON.stringify(excerpts);

if (unchanged) {
  say("Nothing changed.");
  finish(0);
}

if (!WRITE_TOKEN) {
  say("Dry run: SANITY_AVAILABILITY_TOKEN is not set, nothing was saved.");
  finish(0);
}

const response = await fetch(
  `https://${PROJECT}.api.sanity.io/v2026-01-01/data/mutate/${DATASET}`,
  {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${WRITE_TOKEN}` },
    body: JSON.stringify({
      mutations: [
        { createIfNotExists: { _id: DOCUMENT_ID, _type: "customerReviews", showOnSite: false } },
        {
          patch: {
            id: DOCUMENT_ID,
            set: {
              ratingValue: parsed.ratingValue,
              reviewCount: parsed.reviewCount,
              checkedAt: new Date().toISOString(),
              sourceUrl: COMPANY_PAGE,
              excerpts,
            },
          },
        },
      ],
    }),
  },
);
if (!response.ok) {
  say(`Saving failed: Sanity answered ${response.status} ${await response.text()}`);
  finish(2);
}
say("Saved to the Studio.");
finish(0);
