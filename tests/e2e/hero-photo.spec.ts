import { expect, test } from "@playwright/test";

// Geometry is measured without the entrance animations (they move things for the first two seconds).
test.use({ reducedMotion: "reduce" });

// The cookie banner would sit over the bottom of the hero on a first visit; here the choice is already made.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cutler-consent", "declined"));
});

// The hero's picture slot is either the owner's photos (`data-hero-photo`) or, while the Studio has none, the
// decorative placeholder (`data-placeholder="photo"`). These tests read the real dataset, so they hold for whichever
// one is there; only the placeholder has to be decorative and empty.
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

    const wordmark = page.locator("[data-hero-wordmark]").getByRole("img", { name: /CUTLER/ }); // the header logo is hidden while this one shows
    const w = (await wordmark.boundingBox())!;
    const p = (await photo.boundingBox())!;
    const overlapW = Math.min(w.x + w.width, p.x + p.width) - Math.max(w.x, p.x);
    const overlapH = Math.min(w.y + w.height, p.y + p.height) - Math.max(w.y, p.y);
    expect(overlapW, "the picture overlaps the wordmark").toBeGreaterThan(20);
    expect(overlapH, "the picture overlaps the wordmark").toBeGreaterThan(10);
    // The frame is a small part of the sign: it hides little more than half of the letters' height.
    expect(overlapH, "the frame stays small").toBeLessThan(w.height * 0.6);
    expect(p.width, "a smaller frame than before (it was 380 px wide)").toBeLessThanOrEqual(290);

    // At the middle of the overlap, the topmost element is the picture, not a letter.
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

    // The sign is in front of the photo and white, so it reads on the dark veil in both themes.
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

  test("shows the photos in a random order, so the first picture can differ between visits", async ({
    page,
  }) => {
    const first = async (random: number) => {
      await page.addInitScript(`Math.random = () => ${random};`);
      await page.goto("/");
      const photo = page.locator("[data-hero-photo]");
      test.skip((await photo.count()) === 0, "no home photos in the dataset");
      const order = (await photo.getAttribute("data-order"))!.split(",").map(Number);
      expect([...order].sort()).toEqual([...order.keys()]);
      const shown = Number(await photo.getAttribute("data-current"));
      expect(shown).toBe(order[0]);
      // The picture that is visible is the one `data-current` names, the others are transparent.
      const opacities = await photo
        .locator("> [data-i]")
        .evaluateAll((layers) => layers.map((el) => Number(getComputedStyle(el).opacity)));
      expect(opacities[shown]).toBe(1);
      expect(opacities.filter((o) => o === 1)).toHaveLength(1);
      return shown;
    };
    // With the lowest random number the shuffle starts with photo 2, with the highest with photo 1.
    const low = await first(0);
    const high = await first(0.999999);
    expect(low).not.toBe(high);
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
