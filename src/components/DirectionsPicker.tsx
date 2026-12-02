import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/Button";
import { DirectionLinks } from "@/components/DirectionLinks";
import type { Destination } from "@/lib/maps/destination";

/**
 * The "Get directions" action of the contact section: the primary button (neon fill, dark text) is the summary of a
 * native disclosure, and opening it shows the three navigation apps. A native `<details>` works without scripts and by
 * keyboard; nothing depends on hover.
 */
export async function DirectionsPicker({ destination }: { destination: Destination }) {
  const t = await getTranslations("Contact");
  return (
    <details className="group w-full">
      <summary
        className={`${buttonClasses("primary", "w-full cursor-pointer list-none sm:w-auto")} [&::-webkit-details-marker]:hidden`}
      >
        {t("directions.button")}
        {/* The wrapper turns, not the SVG itself (cheaper to animate). */}
        <span
          aria-hidden="true"
          className="ml-2 inline-flex transition-transform group-open:rotate-180 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="size-4">
            <path d="M3 6l5 5 5-5z" />
          </svg>
        </span>
      </summary>
      <div className="mt-2">
        <DirectionLinks destination={destination} />
      </div>
    </details>
  );
}
