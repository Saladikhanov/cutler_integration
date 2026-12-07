import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/Button";
import { ContactLink } from "@/components/ContactLink";
import { ShopMap } from "@/components/ShopMap";
import { VisuallyHidden } from "@/components/VisuallyHidden";
import type { Locale } from "@/i18n/routing";
import type { ParkingSpot } from "@/lib/maps/labels";

type Props = {
  lat: number;
  lng: number;
  parking: ParkingSpot[];
  locale: Locale;
  mapUrl?: string | null;
  className?: string;
};

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export async function ShopMapPanel({ lat, lng, parking, locale, mapUrl, className = "" }: Props) {
  const t = await getTranslations("Contact");
  const spotTotal = parking.reduce((sum, place) => sum + (place.spots ?? 0), 0);
  return (
    <div className={`min-w-0 ${className}`.trim()}>
      <div
        role="region"
        aria-label={t("map.region")}
        className="relative h-80 overflow-hidden bg-surface md:h-96"
      >
        <ShopMap
          lat={lat}
          lng={lng}
          parking={parking}
          locale={locale}
          labels={{
            region: t("map.region"),
            marker: t("map.marker"),
            parking: t("map.parking"),
            zoomIn: t("map.zoomIn"),
            zoomOut: t("map.zoomOut"),
            hintTouch: t("map.hintTouch"),
            hintScroll: t("map.hintScroll"),
            hintScrollMac: t("map.hintScrollMac"),
            show: t("map.show"),
          }}
        >
          <p className="text-small text-muted">{t("map.region")}</p>
          {mapUrl && (
            <ContactLink
              method="maps"
              href={mapUrl}
              {...external}
              className={buttonClasses("secondary", "bg-bg")}
            >
              {t("openMap")}
              <VisuallyHidden> {t("newTab")}</VisuallyHidden>
            </ContactLink>
          )}
        </ShopMap>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 text-small text-muted">
        <span>{t("map.legendEntrance")}</span>
        {parking.length > 0 && (
          <span>
            {spotTotal > 0
              ? t("map.legendParkingCount", { count: spotTotal })
              : t("map.legendParking")}
          </span>
        )}
        <a
          href="https://www.openstreetmap.org/copyright"
          {...external}
          className="underline underline-offset-4 hover:text-ink"
        >
          <span translate="no">{t("map.attribution")}</span>
          <VisuallyHidden> {t("newTab")}</VisuallyHidden>
        </a>
      </p>
    </div>
  );
}
