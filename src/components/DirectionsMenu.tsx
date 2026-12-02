"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** The visible text from `md` up and the accessible name of the icon button below it. */
  label: string;
  /** The server-rendered group of navigation-app links. */
  children: ReactNode;
};

/**
 * The header's "Get directions" dropdown. It is a native `<details>`, so it opens and closes with the keyboard and
 * with scripts off. The script only tidies up what a native disclosure leaves open: Escape closes it (and returns focus
 * to its button), so does a press outside, tabbing away, or choosing an app (which opens in a new tab and would
 * otherwise leave the menu covering the page). Below `md` the button is a 44 px icon; the name stays for screen readers.
 * The panel is positioned against the sticky header, so it drops from the header's lower edge.
 */
export function DirectionsMenu({ label, children }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const close = (returnFocus: boolean) => {
      if (!details.open) return;
      details.open = false;
      if (returnFocus) details.querySelector("summary")?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!details.contains(event.target as Node)) close(false);
    };
    // Choosing an app opens it in a new tab, so close the menu then (one listener for the three links).
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) details.open = false;
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    details.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      details.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details
      ref={ref}
      className="group"
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        // Tabbing out of the menu closes it; a click on its own padding (no next target) does not.
        if (next && !event.currentTarget.contains(next)) event.currentTarget.open = false;
      }}
    >
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center justify-center rounded-control bg-surface text-ui text-ink transition-colors duration-150 group-open:bg-ink group-open:text-bg hover:bg-ink hover:text-bg motion-reduce:transition-none max-md:w-11 md:px-6 [&::-webkit-details-marker]:hidden">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="currentColor"
          className="size-5 md:hidden"
        >
          <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
        </svg>
        <span className="max-md:sr-only">{label}</span>
      </summary>
      <div className="absolute inset-x-0 top-full z-10 bg-surface p-4 md:inset-x-auto md:right-6 md:w-72">
        {children}
      </div>
    </details>
  );
}
