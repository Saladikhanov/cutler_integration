import type { Destination } from "@/lib/maps/destination";

/** The id is also the `contact_method` of the `click_contact` event (specs/002-shop-map-directions/contracts). */
export type DirectionsApp = "maps_google" | "maps_apple" | "maps_waze";

export type DirectionsLink = { id: DirectionsApp; href: string };

/** At most 7 decimals (about a centimetre), a plain dot, no trailing zeros and never an exponent. */
function formatCoordinate(value: number): string {
  return value
    .toFixed(7)
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");
}

/**
 * The three links that open directions to the shop in the visitor's own navigation app, in a fixed order. No start
 * point, travel mode or turn-by-turn flag is ever sent: each app starts from the visitor's own location, and the
 * visitor picks how to travel there. Documented formats (research.md D7):
 * Google Maps "Maps URLs" (`origin` optional, defaults to the device's location), Apple's unified Maps URLs
 * (`/directions`), and Waze Deep Links (`ul?ll=...&navigate=yes`, or `q=` for an address).
 * An address is used only when there are no confirmed coordinates. No destination, no links.
 */
export function directionsLinks(destination: Destination | null): DirectionsLink[] {
  if (!destination) return [];

  if (destination.kind === "coords") {
    const point = encodeURIComponent(
      `${formatCoordinate(destination.lat)},${formatCoordinate(destination.lng)}`,
    );
    return [
      { id: "maps_google", href: `https://www.google.com/maps/dir/?api=1&destination=${point}` },
      { id: "maps_apple", href: `https://maps.apple.com/directions?destination=${point}` },
      { id: "maps_waze", href: `https://waze.com/ul?ll=${point}&navigate=yes` },
    ];
  }

  const text = encodeURIComponent(destination.text);
  return [
    { id: "maps_google", href: `https://www.google.com/maps/dir/?api=1&destination=${text}` },
    { id: "maps_apple", href: `https://maps.apple.com/directions?destination=${text}` },
    { id: "maps_waze", href: `https://waze.com/ul?q=${text}&navigate=yes` },
  ];
}
