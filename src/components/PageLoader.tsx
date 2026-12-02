import { BrandMark } from "@/components/BrandMark";

/**
 * What stands in for a page while its content loads: the brand mark (the C on the accent fill, drawn from CSS so it
 * follows the accent) centred in a full-height main, so the footer keeps its place instead of jumping up under the
 * header. It does not try to copy the page it replaces. Decorative: `aria-busy` on the page, hidden from screen
 * readers; the pulse only runs for visitors who allow motion. It reads no translations or request data, so it can
 * render at once as a Suspense fallback.
 */
export function PageLoader() {
  return (
    <main
      id="main"
      aria-busy="true"
      className="flex min-h-[calc(100svh-4.5rem)] flex-1 items-center justify-center"
    >
      <BrandMark className="size-14 motion-safe:animate-pulse" />
    </main>
  );
}
