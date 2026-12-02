import type { Destination } from "@/lib/maps/destination";

export type DirectionsApp = "maps_google" | "maps_apple" | "maps_waze";

export type DirectionsLink = { id: DirectionsApp; href: string };

function formatCoordinate(value: number): string {
  return value
    .toFixed(7)
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");
}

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
