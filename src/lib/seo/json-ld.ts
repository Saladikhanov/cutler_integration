import type { Locale } from "@/i18n/routing";
import { pickLocale } from "@/lib/sanity/localize";
import type { ShopDetails } from "@/lib/sanity/queries";
import { localizedPath } from "./site";

const DAY_NAMES: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

const TIME = /^\d{2}:\d{2}$/;

function openingHours(ranges: ShopDetails["openingHours"]) {
  const specs = (ranges ?? []).flatMap((range) => {
    const days = range.days.flatMap((day) => (DAY_NAMES[day] ? [DAY_NAMES[day]] : []));
    return days.length > 0 && TIME.test(range.opens) && TIME.test(range.closes)
      ? [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: days,
            opens: range.opens,
            closes: range.closes,
          },
        ]
      : [];
  });
  return specs.length > 0 ? specs : undefined;
}

function geo(value: ShopDetails["geo"]) {
  return typeof value?.lat === "number" && typeof value.lng === "number"
    ? { "@type": "GeoCoordinates", latitude: value.lat, longitude: value.lng }
    : undefined;
}

const isWebAddress = (value: string | null | undefined): value is string =>
  typeof value === "string" && /^https:\/\//.test(value);

export function businessJsonLd(
  shop: ShopDetails | null | undefined,
  locale: Locale,
  siteUrl: URL,
): Record<string, unknown> | null {
  const name = pickLocale(shop?.name, locale);
  if (!shop || !name) return null;
  const sameAs = (shop.social ?? []).map((item) => item.url).filter(isWebAddress);
  const fields: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": new URL("/#business", siteUrl).href,
    name,
    url: new URL(localizedPath(locale), siteUrl).href,
    telephone: shop.phone?.trim() || undefined,
    address: pickLocale(shop.address, locale),
    geo: geo(shop.geo),
    openingHoursSpecification: openingHours(shop.openingHours),
    hasMap: isWebAddress(shop.googleMapsListingUrl)
      ? shop.googleMapsListingUrl
      : isWebAddress(shop.mapUrl)
        ? shop.mapUrl
        : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
