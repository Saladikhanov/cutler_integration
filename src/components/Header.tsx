import { BookingButton } from "@/components/BookingButton";
import { DirectionLinks } from "@/components/DirectionLinks";
import { DirectionsMenu } from "@/components/DirectionsMenu";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getLocale, getTranslations } from "next-intl/server";
import { getDestination } from "@/lib/maps/destination";
import { getBarbers, getShopDetails } from "@/lib/sanity/queries";

const LETTERS = ["c", "u", "t", "l", "e", "r"] as const;

export async function Header() {
  const [t, tc, tcommon, locale, barbers, shop] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Contact"),
    getTranslations("Common"),
    getLocale() as Promise<Locale>,
    getBarbers(),
    getShopDetails(),
  ]);
  const destination = shop ? getDestination(shop, locale) : null;
  return (
    <header data-site-header className="fade-in sticky top-0 z-40 border-b-3 border-ink bg-bg">
      <div className="flex h-18 w-full items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          data-header-logo
          className="flex min-h-11 w-20 items-center min-[380px]:w-28 sm:w-36"
        >
          <svg
            viewBox="0 0 3276 845"
            role="img"
            aria-label={tcommon("logoLabel")}
            fill="currentColor"
            className="block w-full"
          >
            {LETTERS.map((letter, index) => (
              <use
                key={letter}
                href={`/brand/logo-wordmark-letters.svg#${letter}`}
                data-header-letter=""
                style={{ "--i": index } as CSSProperties}
              />
            ))}
          </svg>
        </Link>
        {barbers.length > 0 && (
          <nav aria-label={t("label")} className="ml-auto mr-2 hidden sm:block sm:mr-6">
            <Link
              href="/barbers"
              className="inline-flex min-h-11 items-center px-3 text-ui hover:bg-surface"
            >
              {t("barbers")}
            </Link>
          </nav>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher variant="other" className="hidden min-[360px]:block" />
          <ThemeToggle />
          {destination && (
            <DirectionsMenu label={tc("directions.button")}>
              <DirectionLinks
                destination={destination}
                className="flex flex-col gap-2"
                linkClassName="inline-flex min-h-11 w-full items-center justify-center bg-bg px-6 text-ui text-ink transition-colors duration-150 hover:bg-ink hover:text-bg active:bg-ink active:text-bg motion-reduce:transition-none"
              />
            </DirectionsMenu>
          )}
          <BookingButton location="header" className="max-md:hidden" />
        </div>
      </div>
    </header>
  );
}
