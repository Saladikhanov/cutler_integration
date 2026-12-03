import { loadEnvConfig } from "@next/env";
import { expect, test, type Page } from "@playwright/test";
import { routing, type Locale } from "../../src/i18n/routing";
import { getSiteUrl, localizedPath } from "../../src/lib/seo/site";

loadEnvConfig(process.cwd(), false);

const origin = getSiteUrl().origin;

type Head = { canonical: string | null; alternates: Record<string, string>; robots: string | null };

async function readHead(page: Page): Promise<Head> {
  return page.evaluate(() => ({
    canonical: document.querySelector("link[rel='canonical']")?.getAttribute("href") ?? null,
    alternates: Object.fromEntries(
      [...document.querySelectorAll("link[rel='alternate'][hreflang]")].map((link) => [
        link.getAttribute("hreflang") ?? "",
        link.getAttribute("href") ?? "",
      ]),
    ),
    robots: document.querySelector("meta[name='robots']")?.getAttribute("content") ?? null,
  }));
}

function expectedHead(locale: Locale, rest: string[]) {
  const address = (l: Locale) => `${origin}${localizedPath(l, rest)}`.replace(/\/$/, "");
  const normalized = (value: string) => value.replace(/\/$/, "");
  return {
    canonical: normalized(address(locale)),
    alternates: {
      uk: normalized(address("uk")),
      en: normalized(address("en")),
      "x-default": normalized(address(routing.defaultLocale)),
    },
  };
}

function normalize(head: Head) {
  const trim = (value: string) => value.replace(/\/$/, "");
  return {
    canonical: head.canonical && trim(head.canonical),
    alternates: Object.fromEntries(Object.entries(head.alternates).map(([k, v]) => [k, trim(v)])),
  };
}

const PAGES: { rest: string[] }[] = [{ rest: [] }, { rest: ["privacy"] }];

for (const { rest } of PAGES) {
  for (const locale of routing.locales) {
    const path = localizedPath(locale, rest);
    test(`${path} names its own address and its other language`, async ({ page }) => {
      await page.goto(path);
      const head = normalize(await readHead(page));
      expect(head).toEqual(expectedHead(locale, rest));
      for (const href of [head.canonical, ...Object.values(head.alternates)]) {
        expect(new URL(href ?? "").origin).toBe(origin);
      }
    });
  }
}

for (const locale of routing.locales) {
  const path = localizedPath(locale, ["barbers"]);
  test(`${path} names its own address and its other language`, async ({ page }) => {
    const response = await page.goto(path);
    test.skip(response?.status() === 404, "no barbers are published, so the page does not exist");
    expect(normalize(await readHead(page))).toEqual(expectedHead(locale, ["barbers"]));
  });
}

for (const path of ["/nope", "/en/nope"]) {
  test(`${path} is a real 404 and not indexable`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    const head = await readHead(page);
    expect(head.robots).toContain("noindex");
    expect(head.canonical).toBeNull();
    expect(head.alternates).toEqual({});
  });
}

test("robots.txt allows the site, blocks the service endpoints and names the sitemap", async ({
  request,
}) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toContain("User-Agent: *");
  expect(body).toContain("Allow: /");
  expect(body).toContain("Disallow: /api/");
  expect(body).toContain(`Sitemap: ${origin}/sitemap.xml`);
});

test("sitemap.xml lists pages that all answer, and only on the site address", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const addresses = [...xml.matchAll(/(?:<loc>|href=")([^<"]+)/g)].map((match) => match[1]);
  expect(addresses.length).toBeGreaterThanOrEqual(6);
  for (const address of addresses) {
    const url = new URL(address);
    expect(url.origin).toBe(origin);
    const page = await request.get(`${url.pathname}`);
    expect(page.status(), url.pathname).toBe(200);
  }
  expect(addresses).toContain(`${origin}/`);
  expect(addresses).toContain(`${origin}/en`);
});
