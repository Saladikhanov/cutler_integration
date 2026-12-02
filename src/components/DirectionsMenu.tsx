"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  label: string;
  children: ReactNode;
};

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
