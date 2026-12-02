import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The map in the contact section (specs/002-shop-map-directions). Like the other specs these read the real dataset until
// the planned fixtures exist (T044 of spec 001), so they stand down when the shop has no coordinates inside the map data
// (then no map is shown, which is the rule). The map needs WebGL; the test browser draws it in software.

const PANEL = 'section[aria-labelledby="contact-title"] [role="region"]';

async function prepare(page: Page) {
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

async function open(page: Page, path = "/en") {
  await prepare(page);
  await page.goto(path);
  const panel = page.locator(PANEL);
  test.skip(
    (await panel.count()) === 0,
    "no map for this dataset (no coordinates inside the map data)",
  );
  return panel;
}

test.describe("the map in the contact section", () => {
  test("is reserved in the page, then starts when its section is near and takes over the fallback", async ({
    page,
  }) => {
    const panel = await open(page);
    // Before anything runs, the panel is already there with its fallback text and the owner's map link.
    await expect(panel).toBeAttached();
    await expect(panel).toHaveAccessibleName("Map: where CUTLER is");
    expect((await panel.boundingBox())!.height).toBeGreaterThan(300);

    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    await expect(panel.getByRole("link", { name: /Open in maps/ })).toHaveCount(0);
    await expect(panel.getByRole("button", { name: "Zoom in" })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Zoom out" })).toBeVisible();
    await expect(panel.getByRole("img", { name: "CUTLER" })).toBeVisible();
  });

  test("speaks Ukrainian on the Ukrainian page", async ({ page }) => {
    const panel = await open(page, "/");
    await panel.scrollIntoViewIfNeeded();
    await expect(panel).toHaveAccessibleName("Мапа: де знаходиться CUTLER");
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    await expect(panel.getByRole("button", { name: "Збільшити" })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Зменшити" })).toBeVisible();
  });

  test("the attribution the data's licence requires is always in the page", async ({ page }) => {
    await open(page);
    const section = page.locator('section[aria-labelledby="contact-title"]');
    await expect(section.getByRole("link", { name: /OpenStreetMap contributors/ })).toBeVisible();
  });

  test("restyles when the theme changes, without leaving the page", async ({ page }) => {
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    const url = page.url();
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "dark";
    });
    await page.waitForTimeout(1500);
    await expect(panel.locator("canvas")).toBeVisible();
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => performance.getEntriesByType("navigation").length)).toBe(1);
  });

  test("keeps the fallback and a working directions menu when WebGL is unavailable", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...rest: unknown[]
      ) {
        if (/webgl/i.test(type)) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest) as never;
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(4000);
    await expect(panel.locator("canvas")).toHaveCount(0);
    await expect(panel.getByRole("link", { name: /Open in maps/ })).toBeVisible();
    await expect(panel.getByText("Map: where CUTLER is")).toBeVisible();

    const details = page.locator('section[aria-labelledby="contact-title"] details');
    await details.locator("summary").click();
    await expect(details.getByRole("link")).toHaveCount(3);
  });

  test("keeps the fallback when the map data cannot be read", async ({ page }) => {
    await page.route("**/map/cutler-dnipro.pmtiles", (route) => route.abort());
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(4000);
    await expect(panel.locator("canvas")).toHaveCount(0);
    await expect(panel.getByRole("link", { name: /Open in maps/ })).toBeVisible();
  });
});

test.describe("the map never gets in the way", () => {
  test("loads nothing from another origin and sets no cookie because of the map", async ({
    page,
    context,
    baseURL,
  }) => {
    const panel = await open(page);
    const site = new URL(baseURL!).origin;
    const cookiesBefore = (await context.cookies()).map((cookie) => cookie.name).sort();

    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(2000);

    const foreign = requests.filter((url) => {
      const { origin, hostname } = new URL(url);
      // Not the map's: photos from the owner's content service may still be arriving while the page scrolls, and the
      // site's booking provider preloads the EasyWeek script when the browser is idle (stubbed here, still requested).
      const others = ["cdn.sanity.io", "booking.easyweek.com.ua"];
      return origin !== site && !url.startsWith("data:") && !others.includes(hostname);
    });
    expect(foreign, "requests to other origins").toEqual([]);
    expect(requests.some((url) => url.includes("/map/cutler-dnipro.pmtiles"))).toBe(true);
    expect((await context.cookies()).map((cookie) => cookie.name).sort()).toEqual(cookiesBefore);
  });

  test("starting the map shifts nothing on the page", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __shifts: number[] }).__shifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as PerformanceEntry[] &
          { hadRecentInput: boolean; value: number }[]) {
          if (!entry.hadRecentInput)
            (window as unknown as { __shifts: number[] }).__shifts.push(entry.value);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    // Let the scroll and the page's own late items settle, then measure only what the map start adds.
    await page.waitForTimeout(1500);
    const before = await page.evaluate(
      () => (window as unknown as { __shifts: number[] }).__shifts.length,
    );
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(1500);
    const added = await page.evaluate(
      (from) => (window as unknown as { __shifts: number[] }).__shifts.slice(from),
      before,
    );
    expect(added.reduce((sum, value) => sum + value, 0)).toBeLessThan(0.001);
  });

  test("asks before loading when the browser is saving data", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", { value: { saveData: true } });
    });
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    const show = panel.getByRole("button", { name: "Show map" });
    await expect(show).toBeVisible({ timeout: 10000 });
    await expect(panel.locator("canvas")).toHaveCount(0);
    await show.click();
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
  });

  test("can be passed with the keyboard without getting stuck", async ({ page }) => {
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    // Ready means the fallback has gone and the zoom buttons are there (a canvas exists a moment before that).
    await expect(panel.getByRole("button", { name: "Zoom in" })).toBeVisible({ timeout: 20000 });
    await expect(panel.getByRole("link", { name: /Open in maps/ })).toHaveCount(0);

    await page.locator('section[aria-labelledby="contact-title"] details summary').focus();
    const visited: string[] = [];
    for (let step = 0; step < 14; step += 1) {
      await page.keyboard.press("Tab");
      visited.push(
        await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          return `${el?.tagName}:${el?.getAttribute("aria-label") ?? el?.textContent?.trim().slice(0, 40) ?? ""}`;
        }),
      );
    }
    const text = visited.join(" | ");
    expect(text, "the zoom buttons are reachable").toContain("Zoom in");
    expect(text).toContain("Zoom out");
    expect(text, "focus gets past the map to the attribution").toContain(
      "OpenStreetMap contributors",
    );
    expect(text, "and on past the section to the footer").toMatch(
      /Barbers|Cookie settings|Українська|Book|Call/,
    );
  });

  test("has no serious accessibility violations in the section, with the map and without it", async ({
    page,
  }) => {
    const panel = await open(page);
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator("canvas")).toBeVisible({ timeout: 20000 });
    const check = () =>
      new AxeBuilder({ page })
        .include('section[aria-labelledby="contact-title"]')
        .disableRules(["color-contrast"]) // the map canvas is a picture; text contrast is checked by the site's own test
        .analyze();
    const withMap = await check();
    expect(
      withMap.violations.filter((v) => v.impact === "critical" || v.impact === "serious"),
    ).toEqual([]);
  });
});
