import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/Button";
import { ContactLink } from "@/components/ContactLink";
import { ShopMap } from "@/components/ShopMap";
import { VisuallyHidden } from "@/components/VisuallyHidden";
import type { Locale } from "@/i18n/routing";

type Props = {
  lat: number;
  lng: number;
  locale: Locale;
  /** The owner's own map link, offered inside the panel until the map is ready (and whenever it cannot start). */
  mapUrl?: string | null;
  className?: string;
};

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The map panel of the contact section (specs/002-shop-map-directions): a square box with a fixed height (20 rem on
 * phones, 24 rem from `md`), so its space is reserved before anything loads (an aspect ratio together with a minimum
 * height would force the box wider than a phone), with its fallback (a label and the owner's "Open in maps" link) in the HTML,
 * and below it the attribution the map data's licence requires (OpenStreetMap's; the Protomaps credit is optional and not shown). The attribution is plain text with links, so it stays
 * visible when the map does not load. The map itself starts later, on demand (see `ShopMap`).
 */
export async function ShopMapPanel({ lat, lng, locale, mapUrl, className = "" }: Props) {
  const t = await getTranslations("Contact");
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
          locale={locale}
          labels={{
            region: t("map.region"),
            marker: t("map.marker"),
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
      <p className="mt-2 text-small text-muted">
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
