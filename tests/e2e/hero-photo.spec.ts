import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cutler-consent", "declined"));
});

const SLOT = '[data-hero-photo], [data-placeholder="photo"]';

test.describe("home hero: the barbershop photo slot", () => {
  test("wide screens: a smaller frame above the wordmark, so some letters sit behind it", async ({
    page,
  }) => {
    await page.goto("/");
    test.skip(
      (page.viewportSize()?.width ?? 0) < 640,
      "phones have the full-bleed photo, tested below",
    );
    const photo = page.locator(SLOT);
    await expect(photo).toBeVisible();

    if ((await photo.getAttribute("data-placeholder")) === "photo") {
      await expect(photo).toHaveAttribute("aria-hidden", "true");
      expect((await photo.innerText()).trim()).toBe("");
    }

    const wordmark = page.locator("[data-hero-wordmark]").getByRole("img", { name: /CUTLER/ });
    const w = (await wordmark.boundingBox())!;
    const p = (await photo.boundingBox())!;
    const overlapW = Math.min(w.x + w.width, p.x + p.width) - Math.max(w.x, p.x);
    const overlapH = Math.min(w.y + w.height, p.y + p.height) - Math.max(w.y, p.y);
    expect(overlapW, "the picture overlaps the wordmark").toBeGreaterThan(20);
    expect(overlapH, "the picture overlaps the wordmark").toBeGreaterThan(10);
    expect(overlapH, "the frame stays small").toBeLessThan(w.height * 0.6);
    expect(p.width, "a smaller frame than before (it was 380 px wide)").toBeLessThanOrEqual(290);

    const cx = Math.max(w.x, p.x) + overlapW / 2;
    const cy = Math.max(w.y, p.y) + overlapH / 2;
    const topmostIsPhoto = await page.evaluate(
      ([x, y, slot]) => !!document.elementFromPoint(Number(x), Number(y))?.closest(String(slot)),
      [cx, cy, SLOT],
    );
    expect(topmostIsPhoto).toBe(true);
  });

  test("phones: the photo fills the hero behind a white sign, and nothing indicates how many photos there are", async ({
    page,
  }) => {
    await page.goto("/");
    test.skip(
      (page.viewportSize()?.width ?? 0) >= 640,
      "wide screens keep the framed photo, tested above",
    );
    const photo = page.locator("[data-hero-photo]");
    test.skip(
      (await photo.count()) === 0,
      "no home photos in the dataset (then the small slot stays)",
    );
    await expect(photo).toBeVisible();

    const hero = (await page.locator("main section").first().boundingBox())!;
    const p = (await photo.boundingBox())!;
    expect(p.x).toBeLessThanOrEqual(1);
    expect(Math.abs(p.width - hero.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(p.height - hero.height)).toBeLessThanOrEqual(2);

    const wordmarkBox = page.locator("[data-hero-wordmark]");
    const w = (await wordmarkBox.boundingBox())!;
    const topmostIsSign = await page.evaluate(
      ([x, y]) =>
        !!document.elementFromPoint(Number(x), Number(y))?.closest("[data-hero-wordmark]"),
      [w.x + w.width / 2, w.y + w.height / 2],
    );
    expect(topmostIsSign).toBe(true);
    await expect(wordmarkBox).toHaveCSS("color", "rgb(254, 254, 254)");
    await expect(page.locator(".hero-scrim")).toBeVisible();
  });

  test("always starts on the first photo, so only that one is preloaded", async ({ page }) => {
    await page.goto("/");
    const photo = page.locator("[data-hero-photo]");
    test.skip((await photo.count()) === 0, "no home photos in the dataset");
    await expect(photo).toHaveAttribute("data-current", "0");
    const opacities = await photo
      .locator("> [data-i]")
      .evaluateAll((layers) => layers.map((el) => Number(getComputedStyle(el).opacity)));
    expect(opacities[0]).toBe(1);
    expect(opacities.filter((o) => o === 1)).toHaveLength(1);
  });

  test("never covers the heading or the Book button", async ({ page }) => {
    await page.goto("/");
    for (const target of [
      page.getByRole("heading", { level: 1 }),
      page.locator("main").getByRole("link").first(),
    ]) {
      const b = (await target.boundingBox())!;
      const topmostIsTarget = await target.evaluate(
        (el, [x, y]) => {
          const hit = document.elementFromPoint(x, y);
          return !!hit && (el === hit || el.contains(hit));
        },
        [b.x + b.width / 2, b.y + b.height / 2],
      );
      expect(topmostIsTarget, "text and Book stay on top of the picture").toBe(true);
    }
  });
});

test.describe("home header over the photo", () => {
  test("phones: see-through at the top, solid once the page scrolls", async ({ page }) => {
    await page.goto("/");
    test.skip((page.viewportSize()?.width ?? 0) >= 640, "wide screens keep a solid header");
    test.skip((await page.locator("[data-hero-photo]").count()) === 0, "no home photos");
    const header = page.locator("[data-site-header]");
    const clear = "rgba(0, 0, 0, 0)";

    await expect(header).toHaveCSS("background-color", clear);
    expect((await page.locator("[data-hero-photo]").boundingBox())!.y).toBeLessThanOrEqual(1);

    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(header).not.toHaveCSS("background-color", clear);
  });
});
