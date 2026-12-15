import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    localStorage.setItem("cutler-consent", "declined");
    const style = document.createElement("style");
    style.textContent = "nextjs-portal { display: none !important; }";
    document.addEventListener("DOMContentLoaded", () => document.head.append(style));
  });
  await page.goto(path);
}

const link = (page: Page) => page.locator("header [data-header-logo]");
const letters = (page: Page) => page.locator("header [data-header-letter]");
const scrollPastHero = (page: Page) =>
  page.evaluate(() => window.scrollTo(0, document.documentElement.clientHeight * 1.5));
const opacities = (page: Page) =>
  letters(page).evaluateAll((all) => all.map((el) => Number(getComputedStyle(el).opacity)));

test.describe("the header logo on the home page", () => {
  for (const path of ["/", "/en"]) {
    test(`${path}: hidden while the giant wordmark shows, the whole word once it has scrolled away`, async ({
      page,
    }) => {
      await open(page, path);
      await expect(
        page.locator("[data-hero-wordmark]").getByRole("img", { name: /CUTLER/ }),
      ).toBeVisible();
      await expect(letters(page)).toHaveCount(6);
      await expect.poll(() => opacities(page)).toEqual([0, 0, 0, 0, 0, 0]);
      await expect(link(page)).toHaveCSS("visibility", "hidden");
      await expect(link(page).getByRole("img", { name: /CUTLER/ })).toHaveCount(0);

      await scrollPastHero(page);
      await expect.poll(() => opacities(page), { timeout: 5000 }).toEqual([1, 1, 1, 1, 1, 1]);
      await expect(link(page)).toHaveCSS("visibility", "visible");
      await expect(link(page).getByRole("img", { name: /CUTLER/ })).toHaveCount(1);

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => opacities(page), { timeout: 5000 }).toEqual([0, 0, 0, 0, 0, 0]);
      await expect(link(page)).toHaveCSS("visibility", "hidden");
    });
  }

  test("the letters enter one after another, left to right", async ({ page }) => {
    await open(page, "/en");
    await expect.poll(() => opacities(page)).toEqual([0, 0, 0, 0, 0, 0]);
    await expect(page.locator("html")).toHaveAttribute("data-hero-logo", "on");
    await expect(page.locator("html")).not.toHaveAttribute("data-arrival");
    await scrollPastHero(page);
    await page.waitForTimeout(250);
    const mid = await opacities(page);
    expect(mid[0]).toBeGreaterThan(mid[5]);
    expect(mid[0]).toBeGreaterThanOrEqual(mid[1]);
    expect(mid[1]).toBeGreaterThanOrEqual(mid[2]);
    expect(mid[2]).toBeGreaterThanOrEqual(mid[3]);
  });

  test("keeps its box, so the header does not shift while the letters enter", async ({ page }) => {
    await open(page, "/en");
    const before = await link(page).boundingBox();
    const headerBefore = await page.locator("header").boundingBox();
    await scrollPastHero(page);
    await expect.poll(() => opacities(page), { timeout: 5000 }).toEqual([1, 1, 1, 1, 1, 1]);
    expect(await link(page).boundingBox()).toEqual(before);
    expect(await page.locator("header").boundingBox()).toEqual(headerBefore);
  });

  test("other pages show the whole wordmark", async ({ page }) => {
    await open(page, "/en/barbers");
    await expect.poll(() => opacities(page)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  test("shows the whole wordmark again after leaving the home page", async ({ page }) => {
    await open(page, "/en");
    await expect.poll(() => opacities(page)).toEqual([0, 0, 0, 0, 0, 0]);
    await page.goto("/en/barbers");
    await expect.poll(() => opacities(page)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  test.describe("with scripts disabled", () => {
    test("the whole wordmark is simply always there", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto("/en");
      expect(await opacities(page)).toEqual([1, 1, 1, 1, 1, 1]);
      await context.close();
    });
  });
});

test.describe("coming back to the home page", () => {
  test("the header logo and the bottom bar never show a wrong state on the way back", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "the bottom bar is a phone feature");
    await open(page, "/");
    await page.waitForTimeout(1500);
    await page.evaluate(() =>
      document.querySelector('a[href*="/barbers/"]')?.scrollIntoView({ block: "center" }),
    );
    await page.waitForTimeout(800);
    await page.evaluate(() => document.querySelector<HTMLElement>('a[href*="/barbers/"]')?.click());
    await page.waitForURL(/\/barbers\//);
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const frames: string[] = [];
      Object.assign(window, { frames });
      const read = () => {
        const logo = document.querySelector("[data-header-logo]");
        const letter = document.querySelector("[data-header-letter]");
        const bar = document.querySelector("[data-mobile-bar]");
        const home = location.pathname === "/";
        const logoHidden = logo ? getComputedStyle(logo).visibility === "hidden" : false;
        const letterOpacity = letter ? Number(getComputedStyle(letter).opacity).toFixed(1) : "-";
        const barHidden = bar ? getComputedStyle(bar).visibility === "hidden" : false;
        frames.push(`${home}:${logoHidden}:${letterOpacity}:${barHidden}`);
        if (frames.length < 40) requestAnimationFrame(() => setTimeout(read, 0));
      };
      requestAnimationFrame(() => setTimeout(read, 0));
    });
    await page.goBack();
    await page.waitForTimeout(1200);
    const frames = await page.evaluate(() => (window as unknown as { frames: string[] }).frames);
    const onHome = frames.filter((frame) => frame.startsWith("true:"));
    expect(onHome.length).toBeGreaterThan(0);
    expect(new Set(onHome).size).toBe(1);
  });
});
