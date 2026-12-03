import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { BarberList } from "@/components/BarberList";
import type { Locale } from "@/i18n/routing";
import { getBarbers } from "@/lib/sanity/queries";
import { pageAlternates } from "@/lib/seo/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  return { alternates: pageAlternates(locale, ["barbers"]) };
}

export default async function BarbersPage() {
  if ((await getBarbers()).length === 0) notFound();
  return (
    <main id="main" className="flex-1 text-ink">
      <BarberList />
    </main>
  );
}
