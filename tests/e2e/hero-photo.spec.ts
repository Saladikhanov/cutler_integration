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
  test("is there and above the wordmark so the letters sit behind it", async ({ page }) => {
    await page.goto("/");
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

    // At the middle of the overlap, the topmost element is the picture, not a letter.
    const cx = Math.max(w.x, p.x) + overlapW / 2;
    const cy = Math.max(w.y, p.y) + overlapH / 2;
    const topmostIsPhoto = await page.evaluate(
      ([x, y, slot]) => !!document.elementFromPoint(Number(x), Number(y))?.closest(String(slot)),
      [cx, cy, SLOT],
    );
    expect(topmostIsPhoto).toBe(true);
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
