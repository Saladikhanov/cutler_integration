import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { BarIntent } from "@/components/BarIntent";
import { BarberHero } from "@/components/BarberHero";
import { BarberWorks } from "@/components/BarberWorks";
import { BookingButton } from "@/components/BookingButton";
import { StructuredData } from "@/components/StructuredData";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { firstName, isBarberComplete, withExperienceYears } from "@/lib/sanity/barber-content";
import { imageUrl } from "@/lib/sanity/image";
import { pickLocale } from "@/lib/sanity/localize";
import { getBarber, getBarbers } from "@/lib/sanity/queries";
import { barberJsonLd } from "@/lib/seo/json-ld";
import { sitePageMetadata } from "@/lib/seo/page-metadata";
import { getSiteUrl } from "@/lib/seo/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const barbers = await getBarbers();
  return barbers.length > 0
    ? barbers.map((barber) => ({ slug: barber.slug }))
    : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [barber, locale, t] = await Promise.all([
    getBarber(slug),
    getLocale() as Promise<Locale>,
    getTranslations("Barbers"),
  ]);
  if (!barber) return {};
  const name = pickLocale(barber.name, locale);
  const title = name ? `${name} | CUTLER` : undefined;
  const description = withExperienceYears(
    pickLocale(barber.shortDescription, locale),
    barber.experienceYears,
    (n) => t("years", { n }),
  );
  if (!isBarberComplete(barber)) return { title, robots: { index: false, follow: false } };
  return sitePageMetadata({
    rest: ["barbers", slug],
    title,
    description: description?.includes("{years}") ? undefined : description,
  });
}

async function BarberContent({ params }: Props) {
  const { slug } = await params;
  const [barber, locale, t] = await Promise.all([
    getBarber(slug),
    getLocale() as Promise<Locale>,
    getTranslations("Barbers"),
  ]);
  const name = barber && pickLocale(barber.name, locale);
  if (!barber || !name) notFound();

  const description = withExperienceYears(
    pickLocale(barber.shortDescription, locale),
    barber.experienceYears,
    (n) => t("years", { n }),
  );

  return (
    <main id="main" className="flex-1 text-ink">
      {barber.bookable && (
        <BarIntent userId={barber.easyweekUserId} slug={barber.slug} name={firstName(name)} />
      )}
      <BarberHero
        barber={barber}
        name={name}
        position={pickLocale(barber.position, locale)}
        photoAlt={pickLocale(barber.photo?.alt, locale) ?? name}
        english={(barber.languages ?? []).includes("en")}
        englishLabel={t("english")}
        unavailableLabel={t("unavailable")}
      />
      {description && (
        <section className="beat px-4 py-16 sm:px-6 sm:py-24">
          <div className="reveal-view grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2 md:col-start-2">
              <p className="max-w-[44ch] text-lead">{description}</p>
              <div className="mt-8">
                {barber.bookable ? (
                  <BookingButton
                    location="barber_page"
                    barberSlug={barber.slug}
                    intent={{ kind: "barber", userId: barber.easyweekUserId ?? undefined }}
                    className="w-full max-md:hidden sm:w-auto sm:min-w-56"
                  />
                ) : (
                  <Link
                    href="/barbers"
                    className="inline-flex min-h-11 items-center bg-surface px-4 text-ui"
                  >
                    {t("seeAvailable")}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
      <BarberWorks
        works={barber.works}
        alts={(barber.works ?? []).map(
          (work, index) => pickLocale(work?.alt, locale) ?? `${name}: ${t("works")} ${index + 1}`,
        )}
        title={t("works")}
      />
      <StructuredData
        data={barberJsonLd(
          {
            name,
            slug: barber.slug,
            jobTitle: pickLocale(barber.position, locale),
            description: description?.includes("{years}") ? undefined : description,
            imageUrl: barber.photo?.asset ? imageUrl(barber.photo, 800) : undefined,
            speaksEnglish: (barber.languages ?? []).includes("en"),
          },
          locale,
          getSiteUrl(),
        )}
      />
    </main>
  );
}

export default function BarberPage({ params }: Props) {
  return <BarberContent params={params} />;
}
