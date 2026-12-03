import { describe, expect, it } from "vitest";
import { barberJsonLd, businessJsonLd, serializeJsonLd } from "@/lib/seo/json-ld";
import type { ShopDetails } from "@/lib/sanity/queries";

const site = new URL("https://cutler.com.ua");

const shop: ShopDetails = {
  name: { uk: "CUTLER", en: "CUTLER" },
  address: { uk: "Ламана 18, Дніпро, 49000, Україна", en: "Lamana St 18, Dnipro, 49000, Ukraine" },
  phone: "+380976494909",
  openingHours: [
    { days: ["mon", "tue", "wed", "thu", "fri", "sat"], opens: "10:00", closes: "20:00" },
  ],
  geo: { lat: 48.466135, lng: 35.0562421 },
  mapUrl: "https://maps.app.goo.gl/QpCUVfN3Kh4mgmcK9",
  googleMapsListingUrl: null,
  social: [
    { network: "instagram", url: "https://www.instagram.com/example/" },
    { network: "facebook", url: "https://www.facebook.com/example/" },
  ],
  easyweekBranchId: "123",
  bookingFallbackUrl: "https://cutler.easyweek.com.ua/",
};

describe("businessJsonLd", () => {
  it("describes the shop with the confirmed facts in the page's language", () => {
    expect(businessJsonLd(shop, "en", site)).toEqual({
      "@context": "https://schema.org",
      "@type": "HairSalon",
      "@id": "https://cutler.com.ua/#business",
      name: "CUTLER",
      url: "https://cutler.com.ua/en",
      telephone: "+380976494909",
      address: "Lamana St 18, Dnipro, 49000, Ukraine",
      geo: { "@type": "GeoCoordinates", latitude: 48.466135, longitude: 35.0562421 },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "10:00",
          closes: "20:00",
        },
      ],
      hasMap: "https://maps.app.goo.gl/QpCUVfN3Kh4mgmcK9",
      sameAs: ["https://www.instagram.com/example/", "https://www.facebook.com/example/"],
    });
  });

  it("uses the Ukrainian text and address for the Ukrainian page", () => {
    const data = businessJsonLd(shop, "uk", site);
    expect(data?.url).toBe("https://cutler.com.ua/");
    expect(data?.address).toBe("Ламана 18, Дніпро, 49000, Україна");
  });

  it("omits every field the Studio does not have, and never fills it", () => {
    const data = businessJsonLd(
      { name: { uk: "CUTLER" }, easyweekBranchId: "1", bookingFallbackUrl: "https://x.test/" },
      "uk",
      site,
    );
    expect(Object.keys(data ?? {}).sort()).toEqual(["@context", "@id", "@type", "name", "url"]);
  });

  it("omits an incomplete coordinate pair, bad hours, and addresses that are not https", () => {
    const data = businessJsonLd(
      {
        ...shop,
        geo: { lat: 48.4, lng: null },
        openingHours: [{ days: ["mon"], opens: "ten", closes: "20:00" }],
        mapUrl: "javascript:alert(1)",
        social: [{ network: "x", url: "http://insecure.test" }],
      },
      "en",
      site,
    );
    expect(data).not.toHaveProperty("geo");
    expect(data).not.toHaveProperty("openingHoursSpecification");
    expect(data).not.toHaveProperty("hasMap");
    expect(data).not.toHaveProperty("sameAs");
  });

  it("prefers the Google listing for the map link", () => {
    const data = businessJsonLd(
      { ...shop, googleMapsListingUrl: "https://www.google.com/maps/place/x" },
      "en",
      site,
    );
    expect(data?.hasMap).toBe("https://www.google.com/maps/place/x");
  });

  it("has no rating or review markup", () => {
    const text = JSON.stringify(businessJsonLd(shop, "en", site));
    expect(text).not.toMatch(/aggregateRating|ratingValue|reviewCount|"review"/);
  });

  it("returns nothing without a name in the page's language", () => {
    expect(businessJsonLd(null, "uk", site)).toBeNull();
    expect(businessJsonLd({ ...shop, name: { en: "CUTLER" } }, "uk", site)).toBeNull();
  });
});

describe("serializeJsonLd", () => {
  it("escapes the less-than sign so the data cannot close the script tag", () => {
    const text = serializeJsonLd({ name: "</script><b>" });
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ name: "</script><b>" });
  });
});

describe("barberJsonLd", () => {
  it("describes the barber as working at the shop and drops the fields it lacks", () => {
    expect(
      barberJsonLd({ name: "Іван Івашин", slug: "ivan", speaksEnglish: true }, "uk", site),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": "https://cutler.com.ua/barbers/ivan#person",
      name: "Іван Івашин",
      url: "https://cutler.com.ua/barbers/ivan",
      knowsLanguage: ["uk", "en"],
      worksFor: { "@id": "https://cutler.com.ua/#business" },
    });
  });

  it("uses the English address in the English locale", () => {
    const data = barberJsonLd({ name: "Ivan", slug: "ivan", speaksEnglish: false }, "en", site);
    expect(data.url).toBe("https://cutler.com.ua/en/barbers/ivan");
    expect(data.knowsLanguage).toBeUndefined();
  });
});
