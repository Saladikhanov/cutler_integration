import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/sanity/queries";
import { defaultSeo, pageMetadata, resolveShareImage } from "./metadata";

type SitePageInput = {
  rest?: string[];
  title?: string;
  description?: string;
  useDefaultTitle?: boolean;
};

export async function sitePageMetadata({
  rest,
  title,
  description,
  useDefaultTitle = false,
}: SitePageInput = {}): Promise<Metadata> {
  const [locale, settings, common] = await Promise.all([
    getLocale() as Promise<Locale>,
    getSiteSettings(),
    getTranslations("Common"),
  ]);
  const defaults = defaultSeo(settings, locale);
  return pageMetadata({
    locale,
    rest,
    title: title ?? (useDefaultTitle ? defaults.title : undefined),
    description: description ?? defaults.description,
    image: resolveShareImage(settings, locale, common("logoLabel")),
  });
}
