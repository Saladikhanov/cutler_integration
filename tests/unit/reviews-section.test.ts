import { describe, expect, it } from "vitest";
import { MIN_VISIBLE, nextIndex, visibleReviews } from "@/lib/reviews";
import type { CustomerReviews, ReviewExcerpt } from "@/lib/sanity/queries";

const excerpt = (n: number): ReviewExcerpt => ({
  _key: `k${n}`,
  author: "Юрій",
  date: "2026-10-12",
  text: `Текст ${n}`,
  lang: "uk",
});

const doc = (overrides: Partial<CustomerReviews> = {}): CustomerReviews => ({
  showOnSite: true,
  ratingValue: 5,
  reviewCount: 109,
  excerpts: [excerpt(1), excerpt(2), excerpt(3)],
  ...overrides,
});

describe("visibleReviews", () => {
  it("returns nothing without a document", () => {
    expect(visibleReviews(null)).toBeNull();
  });

  it("returns nothing while the switch is off or unset", () => {
    expect(visibleReviews(doc({ showOnSite: false }))).toBeNull();
    expect(visibleReviews(doc({ showOnSite: null }))).toBeNull();
  });

  it("returns nothing below the minimum number of excerpts", () => {
    expect(MIN_VISIBLE).toBe(3);
    expect(visibleReviews(doc({ excerpts: [excerpt(1), excerpt(2)] }))).toBeNull();
    expect(visibleReviews(doc({ excerpts: null }))).toBeNull();
  });

  it("returns nothing without a usable rating or count", () => {
    expect(visibleReviews(doc({ ratingValue: null }))).toBeNull();
    expect(visibleReviews(doc({ reviewCount: 0 }))).toBeNull();
  });

  it("returns the figures and the excerpts unchanged", () => {
    const value = doc();
    expect(visibleReviews(value)).toEqual({
      ratingValue: 5,
      reviewCount: 109,
      excerpts: value.excerpts,
    });
  });
});

describe("nextIndex", () => {
  it("moves on and wraps to the start after the last card", () => {
    expect(nextIndex(0, 4)).toBe(1);
    expect(nextIndex(3, 4)).toBe(0);
    expect(nextIndex(0, 1)).toBe(0);
  });
});
