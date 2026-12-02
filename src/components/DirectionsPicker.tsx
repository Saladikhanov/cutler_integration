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
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="currentColor"
          className="ml-2 size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        >
          <path d="M3 6l5 5 5-5z" />
        </svg>
      </summary>
      <div className="mt-2">
        <DirectionLinks destination={destination} />
      </div>
    </details>
  );
}
