import { createHash } from "node:crypto";

export const MAX_EXCERPTS = 10;
export const MAX_STORED = 20;
export const MAX_PAGES = 30;
export const MAX_RATING_DROP = 0.3;
export const MAX_COUNT_DROP = 0.1;

export const PLACE_NAMES = /павлогр|pavlogr|pavlohr|дніпр|днепр|dnipr|dnepr/iu;

const LD_JSON = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

export function parseReviews(html) {
  for (const match of String(html).matchAll(LD_JSON)) {
    let block;
    try {
      block = JSON.parse(match[1]);
    } catch {
      continue;
    }
    if (!block?.aggregateRating || !Array.isArray(block.review)) continue;
    const ratingValue = Number(block.aggregateRating.ratingValue);
    const reviewCount = Number(block.aggregateRating.reviewCount);
    if (!(ratingValue >= 1 && ratingValue <= 5))
      throw new Error(`The rating is not between 1 and 5: ${block.aggregateRating.ratingValue}`);
    if (!Number.isInteger(reviewCount) || reviewCount < 1)
      throw new Error(
        `The review count is not a whole number of at least 1: ${block.aggregateRating.reviewCount}`,
      );
    const reviews = block.review.map((review) => ({
      author: String(review?.author?.name ?? "").trim(),
      date: String(review?.datePublished ?? "").slice(0, 10),
      text: String(review?.reviewBody ?? "").trim(),
      rating: Number(review?.reviewRating?.ratingValue),
    }));
    return { ratingValue, reviewCount, reviews };
  }
  throw new Error(
    "No rating and reviews were found in the page data (its layout may have changed).",
  );
}

export function maskName(name) {
  const trimmed = String(name ?? "").trim();
  if (!trimmed || /^anonymous$/i.test(trimmed)) return "";
  const letters = [...trimmed];
  return `${letters.slice(0, letters.length > 2 ? 2 : 1).join("")}***`;
}

export function detectLang(text) {
  return /[Ѐ-ӿ]/.test(text) ? "uk" : "en";
}

export function excerptKey({ author, date, text }) {
  return createHash("sha256").update(`${author}|${date}|${text}`).digest("hex").slice(0, 16);
}

export function keepFiveStar(reviews) {
  return reviews
    .filter(
      (review) =>
        review.rating === 5 &&
        /^\d{4}-\d{2}-\d{2}$/.test(review.date) &&
        /\p{L}/u.test(review.text) &&
        !PLACE_NAMES.test(review.text),
    )
    .map((review) => ({
      _key: excerptKey(review),
      author: maskName(review.author),
      date: review.date,
      text: review.text,
      lang: detectLang(review.text),
      hidden: false,
    }));
}

export function mergeExcerpts(existing, incoming) {
  const byKey = new Map();
  for (const excerpt of incoming) byKey.set(excerpt._key, excerpt);
  for (const excerpt of existing ?? []) byKey.set(excerpt._key, excerpt);
  return [...byKey.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a._key.localeCompare(b._key))
    .slice(0, MAX_EXCERPTS);
}

export function brake(previous, next) {
  if (!previous?.ratingValue || !previous?.reviewCount) return false;
  return (
    next.ratingValue < previous.ratingValue - MAX_RATING_DROP ||
    next.reviewCount < previous.reviewCount * (1 - MAX_COUNT_DROP)
  );
}

export function parseApiPage(body) {
  const items = body?.data;
  const meta = body?.meta;
  if (
    !Array.isArray(items) ||
    !meta ||
    !Number.isInteger(meta.last_page) ||
    !Number.isInteger(meta.total)
  )
    throw new Error("The reviews list has an unexpected shape.");
  const reviews = items.map((item) => ({
    author: String(item?.customer?.first_name ?? "").trim(),
    date: String(item?.review_created_at ?? "").slice(0, 10),
    text: String(item?.content ?? "").trim(),
    rating: Number(item?.stars),
  }));
  return { reviews, lastPage: meta.last_page, total: meta.total };
}

export function summarize(reviews, total) {
  if (reviews.length !== total)
    throw new Error(`Read ${reviews.length} reviews but the list says ${total}.`);
  if (total < 1 || reviews.some((review) => !(review.rating >= 1 && review.rating <= 5)))
    throw new Error("The reviews list holds a missing or invalid star rating.");
  const sum = reviews.reduce((all, review) => all + review.rating, 0);
  return { ratingValue: Math.round((sum / total) * 10) / 10, reviewCount: total };
}

export function selectExcerpts(existing, fresh) {
  const hiddenKeys = new Set(
    (existing ?? []).filter((item) => item.hidden).map((item) => item._key),
  );
  const sorted = [...fresh].sort(
    (a, b) => b.date.localeCompare(a.date) || a._key.localeCompare(b._key),
  );
  const chosen = [];
  let shown = 0;
  for (const item of sorted) {
    const hidden = hiddenKeys.has(item._key);
    if (!hidden && shown >= MAX_EXCERPTS) continue;
    if (chosen.length >= MAX_STORED) break;
    chosen.push({ ...item, hidden });
    if (!hidden) shown += 1;
  }
  return chosen;
}
