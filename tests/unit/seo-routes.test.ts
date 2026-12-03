import { beforeEach, describe, expect, it, vi } from "vitest";

const getBarbers = vi.fn();
vi.mock("@/lib/sanity/queries", () => ({ getBarbers }));

const asset = { asset: { _ref: "image-abc-100x100-jpg" } };
const complete = (slug: string) => ({
  slug,
  photo: asset,
  shortDescription: { uk: "Опис", en: "Description" },
  works: [asset, asset, asset],
});
const incomplete = (slug: string) => ({ slug, photo: null, shortDescription: {}, works: [] });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://cutler.com.ua");
  getBarbers.mockReset();
});

async function loadSitemap() {
  const { default: sitemap } = await import("@/app/sitemap");
  return sitemap();
}

describe("robots", () => {
  it("allows the site, blocks the service endpoints and names the sitemap", async () => {
    const { default: robots } = await import("@/app/robots");
    expect(robots()).toEqual({
      rules: [
        { userAgent: "*", allow: "/", disallow: "/api/" },
        {
          userAgent: expect.arrayContaining(["GPTBot", "ClaudeBot", "PerplexityBot"]),
          allow: "/",
          disallow: "/api/",
        },
      ],
      sitemap: "https://cutler.com.ua/sitemap.xml",
    });
  });
});

describe("sitemap", () => {
  it("lists the home and privacy pages with both languages and no dates", async () => {
    getBarbers.mockResolvedValue([]);
    const entries = await loadSitemap();
    expect(entries).toEqual([
      {
        url: "https://cutler.com.ua/",
        alternates: {
          languages: { uk: "https://cutler.com.ua/", en: "https://cutler.com.ua/en" },
        },
      },
      {
        url: "https://cutler.com.ua/privacy",
        alternates: {
          languages: {
            uk: "https://cutler.com.ua/privacy",
            en: "https://cutler.com.ua/en/privacy",
          },
        },
      },
    ]);
  });

  it("adds the barbers page and only the complete barbers' pages", async () => {
    getBarbers.mockResolvedValue([complete("ivan"), incomplete("petro")]);
    const urls = (await loadSitemap()).map((entry) => entry.url);
    expect(urls).toEqual([
      "https://cutler.com.ua/",
      "https://cutler.com.ua/privacy",
      "https://cutler.com.ua/barbers",
      "https://cutler.com.ua/barbers/ivan",
    ]);
  });

  it("lists the barbers page whenever the page exists, even if no barber is complete", async () => {
    getBarbers.mockResolvedValue([incomplete("petro")]);
    const urls = (await loadSitemap()).map((entry) => entry.url);
    expect(urls).toContain("https://cutler.com.ua/barbers");
    expect(urls).not.toContain("https://cutler.com.ua/barbers/petro");
  });

  it("falls back to the fixed pages when the content service fails", async () => {
    getBarbers.mockRejectedValue(new Error("offline"));
    const urls = (await loadSitemap()).map((entry) => entry.url);
    expect(urls).toEqual(["https://cutler.com.ua/", "https://cutler.com.ua/privacy"]);
  });

  it("follows the configured site address", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://cutler-integration.vercel.app");
    getBarbers.mockResolvedValue([]);
    const entries = await loadSitemap();
    expect(
      entries.every((entry) => entry.url.startsWith("https://cutler-integration.vercel.app/")),
    ).toBe(true);
  });
});
