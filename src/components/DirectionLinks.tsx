import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/Button";
import { ContactLink } from "@/components/ContactLink";
import { VisuallyHidden } from "@/components/VisuallyHidden";
import type { Destination } from "@/lib/maps/destination";
import { directionsLinks, type DirectionsApp } from "@/lib/maps/directions";

const NAME = {
  maps_google: "google",
  maps_apple: "apple",
  maps_waze: "waze",
} as const satisfies Record<DirectionsApp, string>;

type Props = {
  destination: Destination;
  /** Layout of the group; the default is a column on phones and a row from `md`. */
  className?: string;
  /** Look of each link; the default is the secondary button, full width on phones. */
  linkClassName?: string;
};

/**
 * The three navigation-app links (Google Maps, Apple Maps, Waze) as one labelled group. They are plain links that open
 * the visitor's own app (or its web page) in a new tab, so they work without scripts. Shared by the contact section and
 * the header menu. Each records `click_contact` with only the app, once the visitor has accepted analytics.
 */
export async function DirectionLinks({ destination, className, linkClassName }: Props) {
  const t = await getTranslations("Contact");
  const links = directionsLinks(destination);
  if (links.length === 0) return null;

  return (
    <div
      role="group"
      aria-label={t("directions.group")}
      className={className ?? "flex flex-col gap-2 md:flex-row"}
    >
      {links.map((link) => (
        <ContactLink
          key={link.id}
          method={link.id}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName ?? buttonClasses("secondary", "w-full md:w-auto")}
        >
          <span translate="no">{t(`directions.${NAME[link.id]}`)}</span>
          <VisuallyHidden> {t("newTab")}</VisuallyHidden>
        </ContactLink>
      ))}
    </div>
  );
}
