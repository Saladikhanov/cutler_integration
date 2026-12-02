"use client";

import { useLayoutEffect } from "react";
import { holdInstant, watchArrival } from "@/lib/arrival";
import { HEADER_EDGE_PX } from "@/lib/hero-logo";

export function HeroLogoWatch() {
  useLayoutEffect(() => {
    const target = document.querySelector("[data-hero-wordmark]");
    const root = document.documentElement;
    if (!target) return;
    const set = (onScreen: boolean) => {
      root.dataset.heroLogo = onScreen ? "on" : "off";
    };
    const stop = watchArrival(() => set(target.getBoundingClientRect().bottom > HEADER_EDGE_PX));
    const observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting), {
      rootMargin: `-${HEADER_EDGE_PX}px 0px 0px 0px`,
    });
    observer.observe(target);
    return () => {
      stop();
      observer.disconnect();
      holdInstant(100);
      delete root.dataset.heroLogo;
    };
  }, []);
  return null;
}
