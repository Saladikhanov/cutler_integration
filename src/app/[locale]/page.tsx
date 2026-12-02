import { getLocale, getTranslations } from "next-intl/server";
import { BarberList } from "@/components/BarberList";
import { ContactSection } from "@/components/ContactSection";
import { BookingButton } from "@/components/BookingButton";
import { FirstLoadScript } from "@/components/FirstLoadScript";
import { HomePhotoRotation } from "@/components/HomePhotoRotation";
import { HeroLogoWatch } from "@/components/HeroLogoWatch";
import { HeroWordmark3D } from "@/components/HeroWordmark3D";
import { Logo } from "@/components/Logo";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { ServiceList } from "@/components/ServiceList";
import type { Locale } from "@/i18n/routing";
import { heroLogoInitScript } from "@/lib/hero-logo";
import { heroPhotosInitScript } from "@/lib/hero-photos";
import { focusPosition } from "@/lib/sanity/image";
import { pickLocale } from "@/lib/sanity/localize";
import { getSiteSettings } from "@/lib/sanity/queries";

export default async function Home() {
  const [t, locale, settings] = await Promise.all([
    getTranslations("Home"),
    getLocale() as Promise<Locale>,
    getSiteSettings(),
  ]);
  const photos = (settings?.homePhotos ?? []).flatMap((photo) =>
    photo?.asset
      ? [{ image: photo, alt: pickLocale(photo.alt, locale) ?? "", focus: focusPosition(photo) }]
      : [],
  );
  const hasPhotos = photos.length > 0;
  // Phones: the photo fills the hero behind the sign. From sm up: a smaller frame at the lower right, over the letters.
  const frame =
    "lift-wide absolute inset-0 z-0 sm:inset-auto sm:right-[8%] sm:bottom-0 sm:z-10 sm:aspect-3/4 sm:w-[min(22vw,280px)]";
  // Without photos the old small slot stays, so the sign is never white on white.
  const emptySlot =
    "lift relative z-10 -mt-6 ml-auto aspect-3/4 w-1/2 sm:absolute sm:right-[8%] sm:bottom-0 sm:mt-0 sm:w-[min(22vw,280px)]";

  return (
    <main id="main" className="flex-1 text-ink">
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col justify-between gap-10 px-4 pt-10 pb-8 sm:px-6">
        {/* The wordmark and the picture move as one group, so the picture always overlaps the wordmark. */}
        <div className="my-auto">
          {/* The giant wordmark rises into place on load (clipped above and below, so it comes up out of a slot) and drifts sideways as the hero scrolls away (not clipped at the sides, or its edge would be cut). On phones it is white over the full-bleed photo. */}
          <div
            className={`hero-wordmark relative z-[2] [clip-path:inset(0_-20vw)] ${hasPhotos ? "text-photo-ink sm:text-ink" : ""}`}
            data-hero-wordmark
          >
            <div className="drift">
              <div className="rise">
                <HeroWordmark3D>
                  <Logo variant="wordmark" className="w-full" />
                </HeroWordmark3D>
              </div>
            </div>
          </div>
          {/* Hides the header's small logo before the first paint while this one is on screen; HeroLogoWatch keeps it current. */}
          <FirstLoadScript code={heroLogoInitScript} />
          <HeroLogoWatch />
          {/* The photos come from the Studio (up to four, fading in turn); a placeholder until the owner adds them. On phones they fill the hero behind the sign, under a dark veil; from sm up the frame sits above the wordmark, so the lower right letters are behind it. */}
          {hasPhotos ? (
            <>
              <HomePhotoRotation photos={photos.slice(0, 4)} className={frame} />
              {/* Picks this visit's random photo order before the first paint (see heroPhotosInitScript). */}
              <FirstLoadScript code={heroPhotosInitScript} />
              <div aria-hidden="true" className="hero-scrim absolute inset-0 z-[1] sm:hidden" />
            </>
          ) : (
            <PhotoPlaceholder kind="place" className={emptySlot} />
          )}
        </div>
        <div className="lift relative z-20 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className={`font-display text-display-m ${hasPhotos ? "text-photo-ink sm:text-ink" : ""}`}
            >
              {t("headline")}
            </h1>
            <p
              className={`mt-2 max-w-prose text-body ${hasPhotos ? "text-photo-ink/85 sm:text-muted" : "text-muted"}`}
            >
              {t("lead")}
            </p>
          </div>
          <BookingButton location="hero" primary className="w-full sm:w-auto sm:min-w-56" />
        </div>
      </section>
      <ServiceList />
      <BarberList variant="home" />
      <ContactSection />
    </main>
  );
}
