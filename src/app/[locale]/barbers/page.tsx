import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BarberList } from "@/components/BarberList";
import { getBarbers } from "@/lib/sanity/queries";
import { sitePageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Barbers");
  return sitePageMetadata({ rest: ["barbers"], title: `${t("title")} | CUTLER` });
}

export default async function BarbersPage() {
  if ((await getBarbers()).length === 0) notFound();
  return (
    <main id="main" className="flex-1 text-ink">
      <BarberList />
    </main>
  );
}
