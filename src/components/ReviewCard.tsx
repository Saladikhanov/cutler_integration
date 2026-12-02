import type { Locale } from "@/i18n/routing";
import type { ReviewExcerpt } from "@/lib/sanity/queries";

function formatMonth(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

export function ReviewCard({ excerpt, locale }: { excerpt: ReviewExcerpt; locale: Locale }) {
  return (
    <article className="flex w-[85%] shrink-0 snap-start flex-col justify-between gap-6 bg-surface p-5 sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-2rem)/3)]">
      <blockquote lang={excerpt.lang ?? undefined} className="line-clamp-6 text-body">
        {excerpt.text}
      </blockquote>
      <p className="text-small text-muted">
        {excerpt.author ? `${excerpt.author}, ` : ""}
        <time dateTime={excerpt.date.slice(0, 10)}>{formatMonth(excerpt.date, locale)}</time>
      </p>
    </article>
  );
}
