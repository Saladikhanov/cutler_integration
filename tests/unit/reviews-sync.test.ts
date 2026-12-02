import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MAX_EXCERPTS,
  brake,
  detectLang,
  excerptKey,
  keepFiveStar,
  maskName,
  mergeExcerpts,
  parseApiPage,
  parseReviews,
  selectExcerpts,
  summarize,
} from "../../scripts/lib/reviews.mjs";

const html = readFileSync("tests/fixtures/easyweek-reviews.html", "utf8");

type Excerpt = {
  _key: string;
  date: string;
  hidden: boolean;
  text: string;
  author: string;
  lang: string;
};
const excerpt = (n: number, overrides: Partial<Excerpt> = {}): Excerpt => ({
  _key: `key${String(n).padStart(2, "0")}`,
  author: "Ан***",
  date: `2026-01-${String(n).padStart(2, "0")}`,
  text: `Текст ${n}`,
  lang: "uk",
  hidden: false,
  ...overrides,
});

describe("parseReviews", () => {
  it("reads the rating, the count and the reviews", () => {
    const parsed = parseReviews(html);
    expect(parsed.ratingValue).toBe(5);
    expect(parsed.reviewCount).toBe(109);
    expect(parsed.reviews).toHaveLength(5);
    expect(parsed.reviews[0]).toEqual({
      author: "Андрій",
      date: "2026-10-27",
      text: "Дякую!",
      rating: 5,
    });
  });

  it("throws when the data is missing or malformed", () => {
    expect(() => parseReviews("<html></html>")).toThrow();
    expect(() =>
      parseReviews(
        '<script type="application/ld+json">{"aggregateRating":{"ratingValue":7,"reviewCount":3},"review":[]}</script>',
      ),
    ).toThrow(/between 1 and 5/);
    expect(() =>
      parseReviews(
        '<script type="application/ld+json">{"aggregateRating":{"ratingValue":5,"reviewCount":0},"review":[]}</script>',
      ),
    ).toThrow(/whole number/);
  });
});

describe("keepFiveStar", () => {
  it("keeps only 5-star reviews that contain a letter", () => {
    const kept = keepFiveStar(parseReviews(html).reviews);
    expect(kept.map((item: { text: string }) => item.text)).toEqual([
      "Дякую!",
      "Great cut.",
      "Все чудово",
    ]);
  });

  it("masks names, drops anonymous names and sets the language", () => {
    const kept = keepFiveStar(parseReviews(html).reviews);
    expect(kept.map((item: { author: string }) => item.author)).toEqual(["Ан***", "Iv***", ""]);
    expect(kept.map((item: { lang: string }) => item.lang)).toEqual(["uk", "en", "uk"]);
    expect(kept.every((item: { hidden: boolean }) => item.hidden === false)).toBe(true);
  });
});

describe("keepFiveStar place names", () => {
  const review = (text: string) => ({ author: "Ан", date: "2026-01-01", text, rating: 5 });

  it("skips reviews that name a city, in either language and any case", () => {
    const kept = keepFiveStar([
      review("Найкращий у Павлограді"),
      review("Best in PAVLOHRAD"),
      review("Лучший в Днепре"),
      review("Дякую, Дніпро"),
      review("Чудовий майстер"),
    ]);
    expect(kept.map((item: { text: string }) => item.text)).toEqual(["Чудовий майстер"]);
  });
});

describe("maskName", () => {
  it("keeps two letters, or one for very short names", () => {
    expect(maskName("Андрій")).toBe("Ан***");
    expect(maskName("Al")).toBe("A***");
    expect(maskName("Li")).toBe("L***");
    expect(maskName("")).toBe("");
    expect(maskName("anonymous")).toBe("");
  });
});

describe("detectLang and excerptKey", () => {
  it("detects Cyrillic", () => {
    expect(detectLang("Дякую")).toBe("uk");
    expect(detectLang("Thanks")).toBe("en");
  });

  it("makes a stable 16 character key from the unmasked values", () => {
    const key = excerptKey({ author: "Андрій", date: "2026-10-27", text: "Дякую!" });
    expect(key).toMatch(/^[0-9a-f]{16}$/);
    expect(excerptKey({ author: "Андрій", date: "2026-10-27", text: "Дякую!" })).toBe(key);
    expect(excerptKey({ author: "Юрій", date: "2026-10-27", text: "Дякую!" })).not.toBe(key);
  });
});

describe("mergeExcerpts", () => {
  it("de-duplicates, keeps the owner's hidden choice and sorts newest first", () => {
    const merged = mergeExcerpts(
      [excerpt(1, { hidden: true }), excerpt(2)],
      [excerpt(1), excerpt(3)],
    );
    expect(merged.map((item) => item._key)).toEqual(["key03", "key02", "key01"]);
    expect(merged.find((item) => item._key === "key01")?.hidden).toBe(true);
  });

  it("keeps at most the newest MAX_EXCERPTS", () => {
    expect(MAX_EXCERPTS).toBe(10);
    const many = Array.from({ length: 14 }, (_, i) => excerpt(i + 1));
    const merged = mergeExcerpts([], many);
    expect(merged).toHaveLength(10);
    expect(merged[0]._key).toBe("key14");
    expect(merged.at(-1)?._key).toBe("key05");
  });
});

describe("brake", () => {
  const previous = { ratingValue: 5, reviewCount: 100 };

  it("does not brake on the first run or a small change", () => {
    expect(brake(null, { ratingValue: 3, reviewCount: 1 })).toBe(false);
    expect(brake(previous, { ratingValue: 4.8, reviewCount: 105 })).toBe(false);
  });

  it("brakes when the rating drops by more than 0.3 or the count by more than 10%", () => {
    expect(brake(previous, { ratingValue: 4.6, reviewCount: 105 })).toBe(true);
    expect(brake(previous, { ratingValue: 5, reviewCount: 89 })).toBe(true);
    expect(brake(previous, { ratingValue: 5, reviewCount: 90 })).toBe(false);
  });
});

const apiPage = {
  data: [
    {
      stars: 5,
      content: "Дякую!",
      customer: { first_name: "Андрій", middle_name: null, last_name: "Іваненко" },
      booking_uuid: "x",
      review_created_at: "2026-10-27T15:57:54+0000",
    },
    {
      stars: 4,
      content: null,
      customer: { first_name: "Юрій" },
      review_created_at: "2026-10-23T10:00:00+0000",
    },
  ],
  meta: { last_page: 2, total: 3 },
};

describe("parseApiPage", () => {
  it("keeps only the first name, the date, the text and the stars", () => {
    const parsed = parseApiPage(apiPage);
    expect(parsed.lastPage).toBe(2);
    expect(parsed.total).toBe(3);
    expect(parsed.reviews).toEqual([
      { author: "Андрій", date: "2026-10-27", text: "Дякую!", rating: 5 },
      { author: "Юрій", date: "2026-10-23", text: "", rating: 4 },
    ]);
  });

  it("throws on an unexpected shape", () => {
    expect(() => parseApiPage({})).toThrow();
    expect(() => parseApiPage({ data: [], meta: {} })).toThrow();
  });
});

describe("summarize", () => {
  it("gives the average to one decimal and the count", () => {
    const reviews = [...Array.from({ length: 108 }, () => ({ rating: 5 })), { rating: 4 }];
    expect(summarize(reviews, 109)).toEqual({ ratingValue: 5, reviewCount: 109 });
    expect(summarize([{ rating: 5 }, { rating: 4 }], 2).ratingValue).toBe(4.5);
  });

  it("throws when the list is incomplete or invalid", () => {
    expect(() => summarize([{ rating: 5 }], 2)).toThrow(/says 2/);
    expect(() => summarize([{ rating: 9 }], 1)).toThrow();
  });
});

describe("selectExcerpts", () => {
  const fresh = Array.from({ length: 14 }, (_, i) => excerpt(i + 1));

  it("takes the newest ten visible ones", () => {
    const chosen = selectExcerpts([], fresh);
    expect(chosen).toHaveLength(10);
    expect(chosen[0]._key).toBe("key14");
    expect(chosen.at(-1)?._key).toBe("key05");
  });

  it("keeps a hidden one hidden without it using up a slot", () => {
    const chosen = selectExcerpts([excerpt(14, { hidden: true })], fresh);
    expect(chosen.find((item: { _key: string }) => item._key === "key14")?.hidden).toBe(true);
    expect(chosen.filter((item: { hidden: boolean }) => !item.hidden)).toHaveLength(10);
    expect(chosen.at(-1)?._key).toBe("key04");
  });

  it("drops a review that is no longer in the list", () => {
    const chosen = selectExcerpts([excerpt(99)], fresh);
    expect(chosen.some((item: { _key: string }) => item._key === "key99")).toBe(false);
  });
});
