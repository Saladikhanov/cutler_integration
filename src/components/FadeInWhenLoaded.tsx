"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Starts a barber page's entrance when the person's picture has arrived, not when the page paints: the picture, the
 * glow and the name are CSS animations that wait while the section has `data-person-pending`, so they begin together
 * (a fade that ends before a slow download does makes the person pop in, with the name already up). Without scripts,
 * or if the file never loads, the stylesheet reveals everything after a few seconds anyway.
 */
export function FadeInWhenLoaded({ children }: { children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const image = box.current?.querySelector<HTMLImageElement>("img");
    if (!image) return;
    const section = image.closest("[data-person-pending]");
    const done = () => section?.removeAttribute("data-person-pending");
    if (image.complete) {
      done();
      return;
    }
    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
    return () => {
      image.removeEventListener("load", done);
      image.removeEventListener("error", done);
    };
  }, []);
  return (
    <span ref={box} className="contents">
      {children}
    </span>
  );
}
