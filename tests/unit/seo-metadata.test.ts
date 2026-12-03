import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultSeo, pageMetadata, resolveShareImage } from "@/lib/seo/metadata";

afterEach(() => vi.unstubAllEnvs());

const alt = "CUTLER, барбершоп";
const settings = {
  seoDefaults: {
    title: { uk: "CUTLER у Дніпрі", en: "CUTLER in Dnipro" },
    description: { uk: "Опис", en: "Description" },
  },
};

describe("defaultSeo", () => {
  it("picks the title and description in the page's language", () => {
    expect(defaultSeo(settings, "en")).toEqual({
      title: "CUTLER in Dnipro",
      description: "Description",
    });
    expect(defaultSeo(settings, "uk").title).toBe("CUTLER у Дніпрі");
  });

  it("returns nothing for an empty or missing setting, so no tag is invented", () => {
    expect(defaultSeo(null, "uk")).toEqual({ title: undefined, description: undefined });
    expect(defaultSeo({ seoDefaults: { title: { uk: " ", en: "" } } }, "uk").title).toBeUndefined();
  });
});

describe("resolveShareImage", () => {
  it("uses the logo card when the owner has not uploaded an image", () => {
    expect(resolveShareImage(null, "uk", alt)).toEqual({ url: "/brand/share.png", alt });
    expect(resolveShareImage({ shareImage: null }, "en", alt).url).toBe("/brand/share.png");
  });

  it("uses the uploaded image, cropped to 1200 by 630 as a jpg, with its own alt text", () => {
    const image = resolveShareImage(
      {
        shareImage: {
          asset: { _ref: "image-abc123-2000x3000-jpg" },
          alt: { uk: "Фото", en: "Photo" },
        },
      },
      "en",
      alt,
    );
    expect(image.alt).toBe("Photo");
    const url = new URL(image.url);
    expect(url.hostname).toBe("cdn.sanity.io");
    expect(url.searchParams.get("w")).toBe("1200");
    expect(url.searchParams.get("h")).toBe("630");
    expect(url.searchParams.get("fit")).toBe("crop");
    expect(url.pathname.endsWith(".jpg")).toBe(true);
  });

  it("falls back to the card's alt text when the uploaded image has none in the language", () => {
    const image = resolveShareImage(
      { shareImage: { asset: { _ref: "image-abc123-2000x3000-jpg" }, alt: { uk: "Фото" } } },
      "en",
      alt,
    );
    expect(image.alt).toBe(alt);
  });
});

describe("pageMetadata", () => {
  const image = { url: "/brand/share.png", alt };

  it("builds the sharing tags for a Ukrainian page", () => {
    const meta = pageMetadata({ locale: "uk", title: "Т", description: "О", image });
    expect(meta.alternates?.canonical).toBe("/");
    expect(meta.openGraph).toMatchObject({
      type: "website",
      siteName: "CUTLER",
      title: "Т",
      description: "О",
      url: "/",
      locale: "uk_UA",
      alternateLocale: ["en_US"],
      images: [{ url: "/brand/share.png", alt, width: 1200, height: 630 }],
    });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: [{ url: "/brand/share.png", alt }],
    });
  });

  it("builds the English page address and locale", () => {
    const meta = pageMetadata({ locale: "en", rest: ["barbers", "ivan"], image });
    expect(meta.alternates?.canonical).toBe("/en/barbers/ivan");
    expect(meta.openGraph).toMatchObject({
      url: "/en/barbers/ivan",
      locale: "en_US",
      alternateLocale: ["uk_UA"],
    });
  });

  it("leaves the description out when there is none and names the site as the title", () => {
    const meta = pageMetadata({ locale: "uk", image });
    expect("description" in meta).toBe(false);
    expect("title" in meta).toBe(false);
    expect(meta.openGraph).toMatchObject({ title: "CUTLER" });
    expect(meta.openGraph).not.toHaveProperty("description");
  });
});
