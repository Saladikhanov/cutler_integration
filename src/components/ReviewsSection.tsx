import { getLocale, getTranslations } from "next-intl/server";
import { ReviewCard } from "@/components/ReviewCard";
import { ReviewsRow } from "@/components/ReviewsRow";
import type { Locale } from "@/i18n/routing";
import { visibleReviews } from "@/lib/reviews";
import { getCustomerReviews } from "@/lib/sanity/queries";

export async function ReviewsSection() {
  const [locale, t, doc] = await Promise.all([
    getLocale() as Promise<Locale>,
    getTranslations("Reviews"),
    getCustomerReviews(),
  ]);
  const reviews = visibleReviews(doc);
  if (!reviews) return null;
  const rating = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(reviews.ratingValue);

  return (
    <section className="beat px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="reviews-title">
      <div className="reveal-view grid gap-8 md:grid-cols-3">
        <div>
          <h2 id="reviews-title" className="font-display text-display-l">
            {t("title")}
          </h2>
          <p className="mt-6 font-display text-display-xl">
            <span aria-hidden="true">{rating}</span>
            <span className="sr-only">{t("ratingLabel", { rating })}</span>
          </p>
          <div aria-hidden="true" className="mt-3 flex gap-1.5">
            {Array.from({ length: 5 }, (_, i) => (
              <svg
                key={i}
                viewBox="0 0 24 24"
                className={`size-6 ${i < Math.round(reviews.ratingValue) ? "text-ink" : "text-muted/40"}`}
                fill="currentColor"
              >
                <path d="M12 1.5l3.1 7.2 7.9.7-6 5.2 1.8 7.7L12 18.1l-6.8 4.2L7 14.6 1 9.4l7.9-.7z" />
              </svg>
            ))}
          </div>
          <p className="mt-3 text-small text-muted">
            {t("summary", { count: reviews.reviewCount })}
          </p>
        </div>
        <div className="min-w-0 md:col-span-2">
          <ReviewsRow>
            {reviews.excerpts.map((excerpt) => (
              <ReviewCard key={excerpt._key} excerpt={excerpt} locale={locale} />
            ))}
          </ReviewsRow>
        </div>
      </div>
    </section>
  );
}
