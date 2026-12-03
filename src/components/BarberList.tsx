import { getLocale, getTranslations } from "next-intl/server";
import { BarberCard } from "@/components/BarberCard";
import { SwipeRow } from "@/components/SwipeRow";
import { TrackView } from "@/components/TrackView";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pickLocale } from "@/lib/sanity/localize";
import { getBarbers } from "@/lib/sanity/queries";

type Props = {
  variant?: "home" | "all";
};

function formatDay(nextFree: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${nextFree.slice(0, 10)}T00:00:00Z`));
}

export async function BarberList({ variant = "all" }: Props) {
  const [locale, t, barbers] = await Promise.all([
    getLocale() as Promise<Locale>,
    getTranslations("Barbers"),
    getBarbers(),
  ]);

  const cards = barbers.flatMap((barber) => {
    const name = pickLocale(barber.name, locale);
    if (!name) return [];
    return [
      {
        barber,
        name,
        position: pickLocale(barber.position, locale),
        photoAlt: pickLocale(barber.photo?.alt, locale) ?? "",
        english: (barber.languages ?? []).includes("en"),
      },
    ];
  });

  const available = cards.filter((card) => card.barber.bookable);
  const others = cards.filter((card) => !card.barber.bookable);
  const shown = variant === "home" && available.length > 0 ? available : cards;
  const grouped = variant === "all" && available.length > 0 && others.length > 0;
  if (shown.length === 0) return null;
  const onlyAvailable = variant === "home" && available.length > 0;
  const Heading = variant === "all" ? "h1" : "h2";

  const cardFor = (card: (typeof cards)[number], index: number) => (
    <BarberCard
      key={card.barber._id}
      priority={variant === "all" && index === 0}
      barber={card.barber}
      name={card.name}
      position={card.position}
      photoAlt={card.photoAlt}
      english={card.english}
      englishLabel={t("english")}
      unavailableLabel={t("unavailable")}
      freeFromLabel={
        card.barber.nextFree
          ? card.barber.nextFreeDays === 0
            ? t("freeToday")
            : card.barber.nextFreeDays === 1
              ? t("freeTomorrow")
              : t("freeFrom", { date: formatDay(card.barber.nextFree, locale) })
          : undefined
      }
    />
  );
  const grid =
    "max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:gap-4 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-4 max-sm:py-3 max-sm:[scrollbar-width:none] sm:grid sm:grid-cols-2 sm:gap-8 lg:grid-cols-3";

  return (
    <section className="beat px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="barbers-title">
      <TrackView event="view_barbers" />
      <div className="reveal-view grid gap-8 md:grid-cols-3">
        <div>
          <Heading id="barbers-title" className="font-display text-display-l">
            {onlyAvailable ? t("titleAvailable") : t("title")}
          </Heading>
          {onlyAvailable && (
            <Link
              href="/barbers"
              className="mt-6 inline-flex min-h-11 items-center bg-surface px-4 text-ui"
            >
              {t("all")}
            </Link>
          )}
        </div>
        <div className="min-w-0 md:col-span-2">
          {grouped ? (
            <>
              <div>
                <SwipeRow id="available" className={grid}>
                  {available.map(cardFor)}
                </SwipeRow>
              </div>
              <div className="mt-16">
                <h3 className="mb-8 font-display text-display-m">{t("unavailableGroup")}</h3>
                <SwipeRow id="others" className={grid}>
                  {others.map((card) => cardFor(card, 1))}
                </SwipeRow>
              </div>
            </>
          ) : (
            <SwipeRow id="all" className={grid}>
              {shown.map(cardFor)}
            </SwipeRow>
          )}
        </div>
      </div>
    </section>
  );
}
