import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { isBarberComplete } from "@/lib/sanity/barber-content";
import { getBarbers, type ListedBarber } from "@/lib/sanity/queries";
import { getSiteUrl, localizedPath } from "@/lib/seo/site";

async function readBarbers(): Promise<ListedBarber[]> {
  try {
    return await getBarbers();
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const barbers = await readBarbers();
  const pages: string[][] = [
    [],
    ["privacy"],
    ...(barbers.length > 0 ? [["barbers"]] : []),
    ...barbers.filter(isBarberComplete).map((barber) => ["barbers", barber.slug]),
  ];
  return pages.map((rest) => ({
    url: new URL(localizedPath(routing.defaultLocale, rest), base).href,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((locale) => [locale, new URL(localizedPath(locale, rest), base).href]),
      ),
    },
  }));
}
