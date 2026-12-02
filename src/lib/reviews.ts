import type { CustomerReviews, ReviewExcerpt } from "@/lib/sanity/queries";

export const MIN_VISIBLE = 3;

export type VisibleReviews = {
  ratingValue: number;
  reviewCount: number;
  excerpts: ReviewExcerpt[];
};

export function visibleReviews(doc: CustomerReviews | null): VisibleReviews | null {
  if (!doc || doc.showOnSite !== true) return null;
  const { ratingValue, reviewCount } = doc;
  const excerpts = doc.excerpts ?? [];
  if (typeof ratingValue !== "number" || ratingValue < 1 || ratingValue > 5) return null;
  if (typeof reviewCount !== "number" || reviewCount < 1) return null;
  if (excerpts.length < MIN_VISIBLE) return null;
  return { ratingValue, reviewCount, excerpts };
}

export function nextIndex(index: number, count: number) {
  return count > 0 ? (index + 1) % count : 0;
}
