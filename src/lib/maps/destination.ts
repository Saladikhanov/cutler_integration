import type { Locale } from "@/i18n/routing";
import { pickLocale } from "@/lib/sanity/localize";
import type { ShopDetails } from "@/lib/sanity/queries";

export type Destination =
  { kind: "coords"; lat: number; lng: number } | { kind: "address"; text: string };

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function validPair(geo: ShopDetails["geo"]): { lat: number; lng: number } | null {
  const lat = geo?.lat;
  const lng = geo?.lng;
  if (!isNumber(lat) || !isNumber(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

export function getDestination(
  shop: Pick<ShopDetails, "geo" | "address">,
  locale: Locale,
): Destination | null {
  const pair = validPair(shop.geo);
  if (pair) return { kind: "coords", ...pair };
  const text = pickLocale(shop.address, locale);
  return text ? { kind: "address", text } : null;
}
