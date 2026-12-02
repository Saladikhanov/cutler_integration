import { expect, test, type Page } from "@playwright/test";

const PATHS = ["/", "/en"];

async function hasReviews(page: Page) {
  return (await page.locator("#reviews-title").count()) > 0;
}

for (const path of PATHS) {
  test.describe(`reviews section ${path}`, () => {
    test("shows the rating, the count and at least 3 reviews", async ({ page }) => {
      await page.goto(path);
      test.skip(!(await hasReviews(page)), "the reviews section is switched off in the Studio");
      const section = page.locator("section[aria-labelledby='reviews-title']");
      await expect(section.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(section.locator("article").first()).toBeAttached();
      expect(await section.locator("article").count()).toBeGreaterThanOrEqual(3);
      await expect(section.locator("blockquote[lang]").first()).toBeAttached();
      await expect(section.getByRole("group")).toHaveAttribute("aria-label", /.+/);
    });

    test("rotates by itself and the pause button stops it", async ({ page }) => {
      await page.goto(path);
      test.skip(!(await hasReviews(page)), "the reviews section is switched off in the Studio");
      const row = page.locator("section[aria-labelledby='reviews-title'] [role='group']");
      await row.scrollIntoViewIfNeeded();
      const start = await row.evaluate((element) => element.scrollLeft);
      await expect
        .poll(() => row.evaluate((element) => element.scrollLeft), { timeout: 9000 })
        .toBeGreaterThan(start);
      await page.getByRole("button", { name: /pause|зупинити/i }).click();
      await page.waitForTimeout(500);
      const stopped = await row.evaluate((element) => element.scrollLeft);
      await page.waitForTimeout(7500);
      expect(await row.evaluate((element) => element.scrollLeft)).toBe(stopped);
    });

    test("never moves by itself when reduced motion is asked for", async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);
      test.skip(!(await hasReviews(page)), "the reviews section is switched off in the Studio");
      const row = page.locator("section[aria-labelledby='reviews-title'] [role='group']");
      await row.scrollIntoViewIfNeeded();
      await page.waitForTimeout(7500);
      expect(await row.evaluate((element) => element.scrollLeft)).toBe(0);
      await expect(
        page.getByRole("button", { name: /pause|зупинити|start|запустити/i }),
      ).toHaveCount(0);
      await context.close();
    });

    test("holds all the reviews in the HTML without scripts", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      test.skip(!(await hasReviews(page)), "the reviews section is switched off in the Studio");
      expect(
        await page.locator("section[aria-labelledby='reviews-title'] article").count(),
      ).toBeGreaterThanOrEqual(3);
      await context.close();
    });

    test("names no city and sets no cookie", async ({ page, context }) => {
      await page.goto(path);
      test.skip(!(await hasReviews(page)), "the reviews section is switched off in the Studio");
      const text = (
        await page.locator("section[aria-labelledby='reviews-title']").innerText()
      ).toLowerCase();
      expect(text).not.toMatch(/павлогр|pavlogr|pavlohr|дніпр|днепр|dnipr|dnepr/);
      expect(await context.cookies()).toEqual([]);
    });
  });
}
