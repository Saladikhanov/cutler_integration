import { expect, test, type Locator, type Page } from "@playwright/test";

// "Get directions" (specs/002-shop-map-directions): the menu in the header on every page and the one in the contact
// section. Like the other specs these read the real dataset until the planned fixtures exist (T044 of spec 001), so
// they check the shape of the links and not the numbers (the owner may still correct the coordinates), and they stand
// down when the shop has neither coordinates nor an address (then nothing is shown, which is the rule).

const APPS = [
  { name: "Google Maps", start: "https://www.google.com/maps/dir/?api=1&destination=" },
  { name: "Apple Maps", start: "https://maps.apple.com/directions?destination=" },
  { name: "Waze", start: "https://waze.com/ul?" },
];

const SECTION = 'section[aria-labelledby="contact-title"]';

async function prepare(page: Page) {
  // The visitor has already chosen on the consent banner, so it does not sit over the page.
  await page.addInitScript(() => {
    localStorage.setItem("cutler-consent", "declined");
    // The Next.js dev tools button floats over the page in `next dev` only.
    const style = document.createElement("style");
    style.textContent = "nextjs-portal { display: none !important; }";
    document.addEventListener("DOMContentLoaded", () => document.head.append(style));
  });
  await page.route("**/widget.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.EasyWeekWidget=class{show(){}hide(){}destroy(){}setBranch(){}}",
    }),
  );
}

/** The navigation apps open in a new tab; keep the test page where it is. */
async function keepOnPage(links: Locator) {
  await links.evaluateAll((anchors) =>
    anchors.forEach((a) => a.addEventListener("click", (event) => event.preventDefault())),
  );
}

async function expectThreeApps(menu: Locator) {
  const links = menu.getByRole("link");
  await expect(links).toHaveCount(3);
  for (const [index, app] of APPS.entries()) {
    const link = links.nth(index);
    await expect(link).toContainText(app.name);
    expect(await link.getAttribute("href")).toContain(app.start);
    await expect(link).toHaveAttribute("target", "_blank");
    expect(await link.getAttribute("rel")).toContain("noopener");
  }
}

const pages = [
  { path: "/", label: "Прокласти маршрут" },
  { path: "/en", label: "Get directions" },
  { path: "/en/barbers/ivan", label: "Get directions" },
];

test.describe("directions in the contact section", () => {
  for (const { path, label } of pages.slice(0, 2)) {
    test(`${path}: a primary button opens the three navigation apps`, async ({ page }) => {
      await prepare(page);
      await page.goto(path);
      const details = page.locator(`${SECTION} details`);
      test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

      const summary = details.locator("summary");
      await summary.scrollIntoViewIfNeeded();
      await expect(summary).toContainText(label);
      // Closed, the three links are in the page but hidden (so not in the accessibility tree either).
      await expect(details.locator("a")).toHaveCount(3);
      await expect(details.locator("a").first()).toBeHidden();

      await summary.click();
      await expect(details.getByRole("link").first()).toBeVisible();
      await expectThreeApps(details);
      await expect(details.getByRole("group")).toHaveAccessibleName(
        path === "/" ? "Відкрити маршрут у застосунку" : "Open directions in",
      );
    });
  }

  test("keeps the owner's own map link beside it", async ({ page }) => {
    await prepare(page);
    await page.goto("/en");
    test.skip((await page.locator(`${SECTION} details`).count()) === 0, "no confirmed destination");
    // While the map loads (and if it cannot start) its panel offers the same link, so take the section's own: it is
    // the first in the page, beside the address.
    await expect(
      page
        .locator(SECTION)
        .getByRole("link", { name: /Open in maps/ })
        .first(),
    ).toBeVisible();
  });

  test.describe("with scripts disabled", () => {
    test.use({ javaScriptEnabled: false });

    test("the disclosure still opens and the links are there", async ({ page }) => {
      await page.goto("/en");
      const details = page.locator(`${SECTION} details`);
      test.skip((await details.count()) === 0, "no confirmed destination in the dataset");
      await details.locator("summary").scrollIntoViewIfNeeded();
      await details.locator("summary").click();
      await expectThreeApps(details);
    });
  });
});

test.describe("directions in the header", () => {
  for (const { path, label } of pages) {
    test(`${path}: a secondary menu opens the same three apps`, async ({ page }, testInfo) => {
      await prepare(page);
      await page.goto(path);
      const details = page.locator("header details");
      test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

      const summary = details.locator("summary");
      await expect(summary).toBeVisible();
      // From md it reads as a text button; below it is an icon button with the same accessible name.
      await expect(summary).toHaveAccessibleName(label);
      const box = (await summary.boundingBox())!;
      if (testInfo.project.name === "mobile") {
        expect(box.width, "an icon button on phones").toBeLessThanOrEqual(48);
        await expect(summary.locator("span")).not.toBeInViewport();
      } else {
        expect(box.width, "a text button from md").toBeGreaterThan(100);
        await expect(summary.getByText(label)).toBeVisible();
      }
      expect(box.height).toBeGreaterThanOrEqual(44);

      await summary.click();
      await expectThreeApps(details);
      await expect(details.getByRole("link").first()).toBeVisible();
    });
  }

  test("Escape closes it and focus returns to its button", async ({ page }) => {
    await prepare(page);
    await page.goto("/en");
    const details = page.locator("header details");
    test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

    await details.locator("summary").click();
    await details.getByRole("link").first().focus();
    await page.keyboard.press("Escape");
    await expect(details).not.toHaveAttribute("open", "");
    await expect(details.locator("summary")).toBeFocused();
  });

  test("a tap outside closes it", async ({ page }) => {
    await prepare(page);
    await page.goto("/en");
    const details = page.locator("header details");
    test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

    await details.locator("summary").click();
    await expect(details).toHaveAttribute("open", "");
    await page.locator("main").click({ position: { x: 5, y: 400 } });
    await expect(details).not.toHaveAttribute("open", "");
  });

  test("choosing an app closes it", async ({ page }) => {
    await prepare(page);
    await page.goto("/en");
    const details = page.locator("header details");
    test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

    await details.locator("summary").click();
    await keepOnPage(details.getByRole("link"));
    await details.getByRole("link").first().click();
    await expect(details).not.toHaveAttribute("open", "");
  });

  test("tabbing away from the open menu closes it", async ({ page }) => {
    await prepare(page);
    await page.goto("/en");
    const details = page.locator("header details");
    test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

    await details.locator("summary").click();
    await details.getByRole("link").last().focus();
    await page.keyboard.press("Tab");
    await expect(details).not.toHaveAttribute("open", "");
  });

  test.describe("with scripts disabled", () => {
    test.use({ javaScriptEnabled: false });

    test("it still opens and closes by itself", async ({ page }) => {
      await page.goto("/en");
      const details = page.locator("header details");
      test.skip((await details.count()) === 0, "no confirmed destination in the dataset");

      const summary = details.locator("summary");
      await summary.click();
      await expectThreeApps(details);
      await expect(details).toHaveAttribute("open", "");
      await summary.click();
      await expect(details).not.toHaveAttribute("open", "");
    });
  });

  test("at 320 px wide it fits: no sideways scroll and the header keeps its height", async ({
    page,
  }) => {
    await prepare(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en");
    test.skip((await page.locator("header details").count()) === 0, "no confirmed destination");
    const wide = (await page.locator("header").boundingBox())!.height;

    await page.setViewportSize({ width: 320, height: 700 });
    const narrow = (await page.locator("header").boundingBox())!.height;
    expect(narrow, "the header is not taller on a small phone").toBe(wide);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "nothing overflows sideways").toBeLessThanOrEqual(0);
    await expect(page.locator("header details summary")).toBeInViewport({ ratio: 1 });
  });
});
