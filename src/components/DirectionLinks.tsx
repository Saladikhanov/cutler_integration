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
  className?: string;
  linkClassName?: string;
};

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
