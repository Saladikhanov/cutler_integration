"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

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
