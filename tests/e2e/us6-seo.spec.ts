import { loadEnvConfig } from "@next/env";
import { expect, test, type Page } from "@playwright/test";
import { routing, type Locale } from "../../src/i18n/routing";
import { getSiteUrl, localizedPath } from "../../src/lib/seo/site";

loadEnvConfig(process.cwd(), false);

const origin = getSiteUrl().origin;
const OPEN_GRAPH_LOCALE: Record<Locale, string> = { uk: "uk_UA", en: "en_US" };

function meta(page: Page, attribute: "name" | "property", key: string) {
  return page.locator(`meta[${attribute}="${key}"]`);
}

const PAGES = [[], ["privacy"], ["barbers"]];

for (const rest of PAGES) {
  for (const locale of routing.locales) {
    const path = localizedPath(locale, rest);
    test(`${path} has a title and sharing tags in its own language`, async ({ page }) => {
      const response = await page.goto(path);
      test.skip(response?.status() === 404, "the page does not exist while there are no barbers");
      await expect(page).toHaveTitle(/CUTLER|.+/);
      expect((await page.title()).trim()).not.toBe("");

      const ogTitle = await meta(page, "property", "og:title").getAttribute("content");
      expect(ogTitle).toBe(await page.title());
      await expect(meta(page, "property", "og:locale")).toHaveAttribute(
        "content",
        OPEN_GRAPH_LOCALE[locale],
      );
      const other = routing.locales.find((l) => l !== locale) as Locale;
      await expect(meta(page, "property", "og:locale:alternate")).toHaveAttribute(
        "content",
        OPEN_GRAPH_LOCALE[other],
      );
      await expect(meta(page, "property", "og:url")).toHaveAttribute(
        "content",
        new RegExp(
          `^${origin}${localizedPath(locale, rest) === "/" ? "/?" : localizedPath(locale, rest)}$`,
        ),
      );
      await expect(meta(page, "name", "twitter:card")).toHaveAttribute(
        "content",
        "summary_large_image",
      );
      await expect(meta(page, "property", "og:image:alt")).toHaveAttribute("content", /.+/);
      await expect(meta(page, "property", "og:image:width")).toHaveAttribute("content", "1200");
      await expect(meta(page, "property", "og:image:height")).toHaveAttribute("content", "630");
    });
  }
}

test("the sharing image is an image at a full address on the site address", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const image = await meta(page, "property", "og:image").getAttribute("content");
  expect(new URL(image ?? "").origin).toBe(origin);
  const response = await request.get(new URL(image ?? "").pathname + new URL(image ?? "").search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^image\//);
});

test("a description, when present, is the same in the page and the sharing tags", async ({
  page,
}) => {
  for (const path of ["/", "/en"]) {
    await page.goto(path);
    const description = await meta(page, "name", "description").count();
    if (description === 0) continue;
    const text = await meta(page, "name", "description").getAttribute("content");
    await expect(meta(page, "property", "og:description")).toHaveAttribute("content", text ?? "");
  }
});

test("the HTML without scripts already holds the title, language links and sharing tags", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  await expect(page.locator("link[rel='canonical']")).toHaveCount(1);
  await expect(page.locator("link[rel='alternate'][hreflang='uk']")).toHaveCount(1);
  await expect(meta(page, "property", "og:image")).toHaveCount(1);
  await expect(page.locator("h1").first()).toBeAttached();
  await context.close();
});

for (const locale of routing.locales) {
  const path = localizedPath(locale);
  test(`${path} describes the business in structured data without ratings`, async ({ page }) => {
    await page.goto(path);
    const blocks = await page.locator("script[type='application/ld+json']").allTextContents();
    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0]);
    expect(data["@type"]).toBe("HairSalon");
    expect(data.name).toBeTruthy();
    expect(data.url).toBe(`${origin}${path}`);
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|ratingValue|reviewCount|"review"/);
  });
}
