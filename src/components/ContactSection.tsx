import { getLocale, getTranslations } from "next-intl/server";
import { ContactIcon } from "@/components/ContactIcon";
import { ContactLink } from "@/components/ContactLink";
import { DirectionsPicker } from "@/components/DirectionsPicker";
import { ShopMapPanel } from "@/components/ShopMapPanel";
import { VisuallyHidden } from "@/components/VisuallyHidden";
import { buttonClasses } from "@/components/Button";
import type { Locale } from "@/i18n/routing";
import { formatPhone, phoneHref } from "@/lib/format";
import { groupHours } from "@/lib/hours";
import { getDestination } from "@/lib/maps/destination";
import { isWithinMapData } from "@/lib/maps/style";
import { pickLocale } from "@/lib/sanity/localize";
import { getShopDetails } from "@/lib/sanity/queries";

const NETWORKS = ["instagram", "facebook", "tiktok", "youtube"] as const;
type Network = (typeof NETWORKS)[number] | "other";
const networkOf = (value: string): Network =>
  (NETWORKS as readonly string[]).includes(value) ? (value as Network) : "other";

/** "mon" -> "Пн" / "Mon" in the visitor's language. 1 January 2024 was a Monday. */
function dayLabel(index: number, locale: Locale) {
  const text = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 1 + index)),
  );
  return text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, "");
}

const WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/**
 * How to reach the shop and where it is, in two groups. First the quick facts a visitor looks for (the hours, the phone,
 * the social links as small icon links), then the address with its actions (Get directions, the owner's map link)
 * directly beside the map, so what a visitor does about the address sits next to where it is. Each item appears only when the owner has entered it; with nothing
 * entered there is no section. No reviews or ratings (FR-029). "Get directions" (the three navigation apps) appears
 * while there are confirmed coordinates or a confirmed address, and the map while the confirmed coordinates are inside
 * the map data we host (specs/002-shop-map-directions). The map starts later, on demand; its fallback and attribution
 * are in the HTML.
 */
export async function ContactSection() {
  const [locale, t, shop] = await Promise.all([
    getLocale() as Promise<Locale>,
    getTranslations("Contact"),
    getShopDetails(),
  ]);
  if (!shop) return null;

  const address = pickLocale(shop.address, locale);
  const hours = groupHours(shop.openingHours);
  const note = pickLocale(shop.hoursNote, locale);
  const tel = phoneHref(shop.phone);
  const social = (shop.social ?? []).filter((item) => item.url);
  const destination = getDestination(shop, locale);
  const point =
    destination?.kind === "coords" && isWithinMapData(destination.lat, destination.lng)
      ? destination
      : null;
  const hasLocation = address || destination || shop.mapUrl || shop.googleMapsListingUrl;
  const hasReach = tel || social.length > 0;
  if (!hasLocation && !hours && !hasReach) return null;

  const external = { target: "_blank", rel: "noopener noreferrer" } as const;
  const link = "inline-flex min-h-11 items-center text-ui underline underline-offset-4";
  // The number is a plain line with a handset glyph; it underlines only on hover or focus.
  const phoneLink =
    "inline-flex min-h-11 items-center gap-2 text-ui tabular-nums underline-offset-4 hover:underline focus-visible:underline";
  const iconLink =
    "inline-flex size-11 items-center justify-center bg-surface text-ink transition-colors duration-150 hover:bg-ink hover:text-bg active:bg-ink active:text-bg motion-reduce:transition-none";

  return (
    <section className="beat px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="contact-title">
      <div className="reveal-view grid gap-8 md:grid-cols-3">
        <h2 id="contact-title" className="font-display text-display-l">
          {t("title")}
        </h2>
        <div className="flex flex-col gap-12 md:col-span-2">
          {(hours || hasReach) && (
            <div className="grid gap-x-6 gap-y-10 md:grid-cols-5">
              {hours && (
                <div className="md:col-span-2">
                  <ul>
                    {hours.map((group) => {
                      const first = WEEK.indexOf(group.days[0]);
                      const last = WEEK.indexOf(group.days[group.days.length - 1]);
                      const label =
                        group.days.length === 1
                          ? dayLabel(first, locale)
                          : `${dayLabel(first, locale)}–${dayLabel(last, locale)}`;
                      return (
                        <li
                          key={group.days[0]}
                          className="flex min-h-11 items-center justify-between gap-6 border-t border-ink first:border-t-0"
                        >
                          <span className="text-ui">{label}</span>
                          <span className="text-ui tabular-nums">
                            {group.hours
                              ? `${group.hours.opens} – ${group.hours.closes}`
                              : t("closed")}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  {note && <p className="mt-3 text-small text-muted">{note}</p>}
                </div>
              )}

              {/* Rows of 44 px beside the hours rows (their 1 px rule is the gap), so each pair shares a centre line. */}
              {hasReach && (
                <div
                  className={`flex flex-col items-start gap-2 md:gap-px ${hours ? "md:col-span-3" : "md:col-span-5"}`}
                >
                  {tel && shop.phone && (
                    <ContactLink method="phone" href={tel} className={phoneLink}>
                      <ContactIcon glyph="phone" />
                      {formatPhone(shop.phone)}
                    </ContactLink>
                  )}
                  {social.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {social.map((item) => {
                        const network = networkOf(item.network);
                        return (
                          <li key={item.url}>
                            <ContactLink
                              method={network}
                              href={item.url}
                              {...external}
                              className={iconLink}
                            >
                              <ContactIcon glyph={network} />
                              <VisuallyHidden>
                                <span translate="no">{t(`networks.${network}`)}</span> {t("newTab")}
                              </VisuallyHidden>
                            </ContactLink>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {hasLocation && (
            <div className="grid gap-6 md:grid-cols-5">
              <div
                className={`flex min-w-0 flex-col items-start gap-3 ${point ? "md:col-span-2" : "md:col-span-5"}`}
              >
                {address && <p className="text-body">{address}</p>}
                {destination && <DirectionsPicker destination={destination} />}
                {shop.mapUrl && (
                  <ContactLink
                    method="maps"
                    href={shop.mapUrl}
                    {...external}
                    className={buttonClasses("secondary")}
                  >
                    {t("openMap")}
                    <VisuallyHidden> {t("newTab")}</VisuallyHidden>
                  </ContactLink>
                )}
                {shop.googleMapsListingUrl && (
                  <ContactLink
                    method="maps"
                    href={shop.googleMapsListingUrl}
                    {...external}
                    className={link}
                  >
                    {t("googleMaps")}
                    <VisuallyHidden> {t("newTab")}</VisuallyHidden>
                  </ContactLink>
                )}
              </div>
              {point && (
                <ShopMapPanel
                  className="md:col-span-3"
                  lat={point.lat}
                  lng={point.lng}
                  locale={locale}
                  mapUrl={shop.mapUrl}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
