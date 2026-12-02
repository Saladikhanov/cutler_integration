import { expect, test, type Page } from "@playwright/test";

// The home hero's photo transition (specs/003-hero-wordmark-3d, story 4): the page's own photos are always there and
// stay the content and the fallback. Whether a headless browser's software graphics pass the frame-rate test is not
// something to assert, so the "capable device" test accepts either outcome and checks what must hold in both.

type Signals = { saveData?: boolean; effectiveType?: string };

async function open(page: Page, path: string, signals?: Signals) {
  await page.addInitScript((value) => {
    localStorage.setItem("cutler-consent", "declined");
    const style = document.createElement("style");
    style.textContent = "nextjs-portal { display: none !important; }";
    document.addEventListener("DOMContentLoaded", () => document.head.append(style));
    if (value) Object.defineProperty(navigator, "connection", { value, configurable: true });
  }, signals);
  await page.goto(path);
  await page.waitForLoadState("load");
}

const photos = (page: Page) => page.locator("[data-hero-photo]");
const state = (page: Page) => photos(page).getAttribute("data-photo-3d");
// The loader waits for the load event and an idle moment (at most 3 s) before it decides anything.
const SETTLE_MS = 4500;

async function expectCrossfade(page: Page) {
  await expect(photos(page).locator("canvas")).toHaveCount(0);
  expect(await state(page)).toBe("flat");
  await expect(photos(page).locator("[data-i]").first()).toHaveCSS("transition-duration", "1s");
}

test.describe("the hero photos keep the crossfade when 3D is not allowed", () => {
  test("Save-Data is on", async ({ page }) => {
    await open(page, "/", { saveData: true, effectiveType: "4g" });
    await page.waitForTimeout(SETTLE_MS);
    await expectCrossfade(page);
  });

  test("the connection is reported as 3G", async ({ page }) => {
    await open(page, "/en", { effectiveType: "3g" });
    await page.waitForTimeout(SETTLE_MS);
    await expectCrossfade(page);
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });
    test("is asked for", async ({ page }) => {
      await open(page, "/");
      await page.waitForTimeout(SETTLE_MS);
      await expect(photos(page).locator("canvas")).toHaveCount(0);
      expect(await state(page)).toBe("flat");
    });
  });
});

test.describe("a device that may get the photo transition", () => {
  for (const path of ["/", "/en"]) {
    test(`${path}: ends on the crossfade or the canvas, never broken, never wider than the screen`, async ({
      page,
    }) => {
      await open(page, path, { saveData: false, effectiveType: "4g" });
      await page.waitForTimeout(SETTLE_MS);
      await expect
        .poll(async () => (await state(page)) !== "loading", { timeout: 20000, intervals: [500] })
        .toBe(true);
      const final = await state(page);
      expect(["flat", "ready"]).toContain(final);

      // The page's own photos stay in the document either way, and the canvas (if any) is hidden from assistive tech.
      expect(await photos(page).locator("[data-i] img").count()).toBeGreaterThan(1);
      const canvasHidden = await photos(page)
        .locator("canvas")
        .evaluateAll((all) => all.every((el) => el.closest("[aria-hidden='true']") !== null));
      expect(canvasHidden).toBe(true);
      expect(await photos(page).locator("canvas[tabindex]").count()).toBe(0);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
