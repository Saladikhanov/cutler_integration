import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, localizedPath, pageAlternates } from "@/lib/seo/site";

afterEach(() => vi.unstubAllEnvs());

describe("getSiteUrl", () => {
  it("defaults to the production domain when unset or empty", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(getSiteUrl().origin).toBe("https://cutler.com.ua");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    expect(getSiteUrl().origin).toBe("https://cutler.com.ua");
  });

  it("uses the configured address", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://cutler-integration.vercel.app");
    expect(getSiteUrl().origin).toBe("https://cutler-integration.vercel.app");
  });

  it("adds a missing scheme, trims spaces and drops a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "  cutler-integration.vercel.app/ ");
    expect(getSiteUrl().href).toBe("https://cutler-integration.vercel.app/");
    expect(new URL("/en", getSiteUrl()).href).toBe("https://cutler-integration.vercel.app/en");
  });
});

describe("localizedPath", () => {
  it("leaves the default locale unprefixed", () => {
    expect(localizedPath("uk")).toBe("/");
    expect(localizedPath("uk", ["privacy"])).toBe("/privacy");
    expect(localizedPath("uk", ["barbers", "ivan"])).toBe("/barbers/ivan");
  });

  it("prefixes the other locale", () => {
    expect(localizedPath("en")).toBe("/en");
    expect(localizedPath("en", ["privacy"])).toBe("/en/privacy");
    expect(localizedPath("en", ["barbers", "ivan"])).toBe("/en/barbers/ivan");
  });
});

describe("pageAlternates", () => {
  it("makes the canonical the page's own address and lists both languages", () => {
    expect(pageAlternates("en", ["privacy"])).toEqual({
      canonical: "/en/privacy",
      languages: { uk: "/privacy", en: "/en/privacy", "x-default": "/privacy" },
    });
    expect(pageAlternates("uk")).toEqual({
      canonical: "/",
      languages: { uk: "/", en: "/en", "x-default": "/" },
    });
  });
});
