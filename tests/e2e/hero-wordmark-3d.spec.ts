import { expect, test, type Page } from "@playwright/test";

// The home hero's 3D wordmark (specs/003-hero-wordmark-3d): the flat wordmark is always there first and stays whenever 3D
// is not allowed or fails. Whether a headless browser's software graphics pass the frame-rate test is not something to
// assert, so the "capable device" test accepts either outcome and checks what must hold in both.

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

const hero = (page: Page) => page.locator("[data-hero-wordmark]");
const state = (page: Page) =>
  hero(page).locator("[data-wordmark-3d]").getAttribute("data-wordmark-3d");
// The loader waits for the load event and an idle moment (at most 3 s) before it decides anything.
const SETTLE_MS = 4500;

async function expectFlatEverywhere(page: Page) {
  await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCount(1);
  await expect(hero(page).locator("canvas")).toHaveCount(0);
  expect(await state(page)).toBe("flat");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("the hero wordmark stays flat when 3D is not allowed", () => {
  test("Save-Data is on", async ({ page }) => {
    await open(page, "/", { saveData: true, effectiveType: "4g" });
    await page.waitForTimeout(SETTLE_MS);
    await expectFlatEverywhere(page);
  });

  test("the connection is reported as 3G", async ({ page }) => {
    await open(page, "/en", { effectiveType: "3g" });
    await page.waitForTimeout(SETTLE_MS);
    await expectFlatEverywhere(page);
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });
    test("is asked for", async ({ page }) => {
      await open(page, "/");
      await page.waitForTimeout(SETTLE_MS);
      await expectFlatEverywhere(page);
    });
  });

  test("the letters' file cannot be loaded", async ({ page }) => {
    // Only the script's fetch of the wordmark is blocked; the flat wordmark draws the same file as a CSS mask.
    await page.route("**/brand/logo-wordmark.svg", (route) =>
      route.request().resourceType() === "fetch" ? route.abort() : route.continue(),
    );
    await open(page, "/");
    await page.waitForTimeout(SETTLE_MS + 1500);
    await expectFlatEverywhere(page);
    await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toBeVisible();
  });
});

test.describe("a device that may get the 3D wordmark", () => {
  for (const path of ["/", "/en"]) {
    test(`${path}: ends flat or in 3D, never broken, never wider than the screen`, async ({
      page,
    }) => {
      await open(page, path, { saveData: false, effectiveType: "4g" });
      // The loader waits for idle first; then `loading` is the in-between state, and it must settle one way or the other.
      await page.waitForTimeout(SETTLE_MS);
      await expect
        .poll(async () => (await state(page)) !== "loading", { timeout: 20000, intervals: [500] })
        .toBe(true);
      await page.waitForTimeout(1500);
      const final = await state(page);
      expect(["flat", "ready"]).toContain(final);

      // One accessible logo in the hero in either case, and the canvas (if any) is hidden from assistive technology.
      await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCount(1);
      const hasHiddenCanvasParent = await hero(page)
        .locator("canvas")
        .evaluateAll((all) => all.every((el) => el.closest("[aria-hidden='true']") !== null));
      expect(hasHiddenCanvasParent).toBe(true);

      // Nothing in the wordmark takes keyboard focus.
      expect(
        await hero(page).locator("canvas[tabindex], [data-wordmark-3d] [tabindex]").count(),
      ).toBe(0);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      if (final === "ready") {
        // The flat wordmark is hidden, not removed, so the logo keeps its name.
        await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCSS("opacity", "0");
      } else {
        await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCSS("opacity", "1");
      }
    });
  }
});
