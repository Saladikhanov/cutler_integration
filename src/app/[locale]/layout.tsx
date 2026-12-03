import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Onest, Roboto_Condensed } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { BookingProvider } from "@/components/BookingProvider";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { Header } from "@/components/Header";
import { ThemeScript } from "@/components/ThemeScript";
import { getShopDetails } from "@/lib/sanity/queries";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/seo/site";
import "../globals.css";

const robotoCondensed = Roboto_Condensed({
  subsets: ["cyrillic", "cyrillic-ext", "latin"],
  weight: ["700", "800", "900"],
  variable: "--font-roboto-condensed",
  display: "swap",
});

const onest = Onest({
  subsets: ["cyrillic", "cyrillic-ext", "latin"],
  weight: ["400", "600"],
  variable: "--font-onest",
  display: "swap",
});

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fefefe" },
    { media: "(prefers-color-scheme: dark)", color: "#222222" },
  ],
};

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "CUTLER",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, shop] = await Promise.all([getTranslations("Common"), getShopDetails()]);

  return (
    <html
      lang={locale}
      className={`${robotoCondensed.variable} ${onest.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://booking.easyweek.com.ua" />
        <ThemeScript />
      </head>
      <body
        className="flex min-h-dvh flex-col pb-(--mobile-bar-h) md:pb-0"
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-bg focus:p-2 focus:text-ink"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <AnalyticsProvider gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || undefined}>
            <BookingProvider
              branchId={shop?.easyweekBranchId}
              fallbackUrl={shop?.bookingFallbackUrl}
            >
              <Header />
              {children}
              <Footer />
              <Suspense fallback={null}>
                <MobileBar phone={shop?.phone} />
              </Suspense>
            </BookingProvider>
          </AnalyticsProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
