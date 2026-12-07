import type { Locale } from "@/i18n/routing";
import type { ParkingSpot } from "@/lib/maps/labels";
import { isWithinMapData } from "@/lib/maps/style";
import { pickLocale } from "@/lib/sanity/localize";
import type { ShopDetails } from "@/lib/sanity/queries";

export function getParkingPlaces(
  places: ShopDetails["parkingSpots"],
  locale: Locale,
  spotsText: (count: number) => string,
): ParkingSpot[] {
  return (places ?? []).flatMap((place) => {
    const { lat, lng } = place;
    if (typeof lat !== "number" || typeof lng !== "number" || !isWithinMapData(lat, lng)) return [];
    const spots = place.spots && place.spots > 0 ? place.spots : null;
    const label =
      [pickLocale(place.name, locale), spots ? spotsText(spots) : null]
        .filter(Boolean)
        .join(", ") || null;
    return [{ id: place._key, lat, lng, spots, label }];
  });
}
