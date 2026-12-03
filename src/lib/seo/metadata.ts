import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { SHARE_IMAGE_SIZE, shareImageUrl } from "@/lib/sanity/image";
import { pickLocale } from "@/lib/sanity/localize";
import type { SiteSettings } from "@/lib/sanity/queries";
import { localizedPath, pageAlternates } from "./site";

const SITE_NAME = "CUTLER";
const FALLBACK_IMAGE_PATH = "/brand/share.png";
const OPEN_GRAPH_LOCALE: Record<Locale, string> = { uk: "uk_UA", en: "en_US" };

export type ShareImage = { url: string; alt: string };

export function resolveShareImage(
  settings: SiteSettings | null | undefined,
  locale: Locale,
  fallbackAlt: string,
): ShareImage {
  const image = settings?.shareImage;
  if (image?.asset) {
    return { url: shareImageUrl(image), alt: pickLocale(image.alt, locale) ?? fallbackAlt };
  }
  return { url: FALLBACK_IMAGE_PATH, alt: fallbackAlt };
}

export function defaultSeo(settings: SiteSettings | null | undefined, locale: Locale) {
  return {
    title: pickLocale(settings?.seoDefaults?.title, locale),
    description: pickLocale(settings?.seoDefaults?.description, locale),
  };
}

type PageMetadataInput = {
  locale: Locale;
  rest?: string[];
  title?: string;
  description?: string;
  image: ShareImage;
};

export function pageMetadata({
  locale,
  rest = [],
  title,
  description,
  image,
}: PageMetadataInput): Metadata {
  const images = [{ ...image, ...SHARE_IMAGE_SIZE }];
  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    alternates: pageAlternates(locale, rest),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: title ?? SITE_NAME,
      ...(description !== undefined && { description }),
      url: localizedPath(locale, rest),
      locale: OPEN_GRAPH_LOCALE[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => OPEN_GRAPH_LOCALE[other]),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: title ?? SITE_NAME,
      ...(description !== undefined && { description }),
      images: images.map(({ url, alt }) => ({ url, alt })),
    },
  };
}
