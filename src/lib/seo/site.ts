import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

const DEFAULT_SITE_URL = "https://cutler.com.ua";

export function getSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
}

export function localizedPath(locale: Locale, rest: string[] = []): string {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  const tail = rest.length > 0 ? `/${rest.join("/")}` : "";
  return `${prefix}${tail}` || "/";
}

export function pageAlternates(
  locale: Locale,
  rest: string[] = [],
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localizedPath(locale, rest),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localizedPath(l, rest)])),
      "x-default": localizedPath(routing.defaultLocale, rest),
    },
  };
}
