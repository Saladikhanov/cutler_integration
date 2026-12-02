import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import type { Locale } from "@/i18n/routing";
import { formatPhone, phoneHref } from "@/lib/format";
import { pickLocale } from "@/lib/sanity/localize";
import { getBarbers, getShopDetails } from "@/lib/sanity/queries";

/** The current year, read inside a cache so the prerender stays static; it refreshes with the cache. */
async function getYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** Site footer: the full logo lockup and both languages. Contact details join it with the contact section (US5). */
export async function Footer() {
  const [t, f, barbers, year, locale, shop] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Footer"),
    getBarbers(),
    getYear(),
    getLocale() as Promise<Locale>,
    getShopDetails(),
  ]);
  const address = shop && pickLocale(shop.address, locale);
  const tel = shop ? phoneHref(shop.phone) : null;
  return (
    <footer className="border-t-3 border-ink bg-surface py-10">
      <div className="flex w-full flex-col gap-8 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="w-64 sm:w-80">
          <Logo />
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          {(address || tel) && (
            <address className="flex flex-col text-ui not-italic sm:items-end">
              {tel && shop?.phone && (
                <a
                  href={tel}
                  className="inline-flex min-h-11 items-center tabular-nums hover:underline"
                >
                  <span className="sr-only">{f("phone")}: </span>
                  {formatPhone(shop.phone)}
                </a>
              )}
              {address && <span className="py-2">{address}</span>}
            </address>
          )}
          <nav aria-label={t("footerLabel")} className="flex flex-col sm:items-end">
            {barbers.length > 0 && (
              <Link
                href="/barbers"
                className="inline-flex min-h-11 items-center text-ui hover:underline"
              >
                {t("barbers")}
              </Link>
            )}
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center text-ui hover:underline"
            >
              {f("privacy")}
            </Link>
          </nav>
          <CookieSettingsButton />
          <LanguageSwitcher variant="all" />
        </div>
      </div>
      <p className="mt-8 px-4 text-small sm:px-6">{f("copyright", { year })}</p>
    </footer>
  );
}
