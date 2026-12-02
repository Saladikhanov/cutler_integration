import type { Locale } from "@/i18n/routing";
import { pickLocale } from "@/lib/sanity/localize";
import type { ShopDetails } from "@/lib/sanity/queries";

/**
 * Where a visitor is sent (specs/002-shop-map-directions/data-model.md): the shop's confirmed coordinates, or,
 * without them, its confirmed address as text (the navigation apps look it up).
 */
export type Destination =
  { kind: "coords"; lat: number; lng: number } | { kind: "address"; text: string };

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** Both numbers or neither; latitude -90 to 90, longitude -180 to 180. Anything else is ignored, never repaired. */
function validPair(geo: ShopDetails["geo"]): { lat: number; lng: number } | null {
  const lat = geo?.lat;
  const lng = geo?.lng;
  if (!isNumber(lat) || !isNumber(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/**
 * The destination for the directions links and the map, or null when the owner has confirmed neither coordinates
 * nor an address in this language (FR-010: nothing is guessed, and the address never falls back to the other language).
 */
export function getDestination(
  shop: Pick<ShopDetails, "geo" | "address">,
  locale: Locale,
): Destination | null {
  const pair = validPair(shop.geo);
  if (pair) return { kind: "coords", ...pair };
  const text = pickLocale(shop.address, locale);
  return text ? { kind: "address", text } : null;
}
