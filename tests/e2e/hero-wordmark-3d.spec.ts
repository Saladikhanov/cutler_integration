import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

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
      await page.waitForTimeout(SETTLE_MS);
      await expect
        .poll(async () => (await state(page)) !== "loading", { timeout: 20000, intervals: [500] })
        .toBe(true);
      await page.waitForTimeout(1500);
      const final = await state(page);
      expect(["flat", "ready"]).toContain(final);

      await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCount(1);
      const hasHiddenCanvasParent = await hero(page)
        .locator("canvas")
        .evaluateAll((all) => all.every((el) => el.closest("[aria-hidden='true']") !== null));
      expect(hasHiddenCanvasParent).toBe(true);

      expect(
        await hero(page).locator("canvas[tabindex], [data-wordmark-3d] [tabindex]").count(),
      ).toBe(0);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      if (final === "ready") {
        await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCSS("opacity", "0");
      } else {
        await expect(hero(page).getByRole("img", { name: /CUTLER/ })).toHaveCSS("opacity", "1");
      }
    });
  }
});

test.describe("the 3D wordmark rolls", () => {
  test("the letters move soon after the swap, not only at the first repeat", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "the photo frame sits away from the left letters only on wide screens",
    );
    await open(page, "/", { saveData: false, effectiveType: "4g" });
    const deadline = Date.now() + 15000;
    while ((await state(page)) !== "ready" && Date.now() < deadline) await page.waitForTimeout(100);
    test.skip((await state(page)) !== "ready", "this device did not pass the frame-rate test");

    const box = await hero(page).boundingBox();
    expect(box).not.toBeNull();
    const clip = { x: box!.x, y: box!.y, width: box!.width * 0.35, height: box!.height };
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      seen.add(
        createHash("md5")
          .update(await page.screenshot({ clip }))
          .digest("hex"),
      );
      await page.waitForTimeout(150);
    }
    expect(seen.size).toBeGreaterThan(2);
  });
});
