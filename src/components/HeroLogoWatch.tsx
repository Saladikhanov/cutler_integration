"use client";

import { useLayoutEffect } from "react";
import { HEADER_EDGE_PX } from "@/lib/hero-logo";

function withoutMotion(root: HTMLElement, change: () => void) {
  root.dataset.heroLogoInstant = "";
  change();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      delete root.dataset.heroLogoInstant;
    }),
  );
}

export function HeroLogoWatch() {
  useLayoutEffect(() => {
    const target = document.querySelector("[data-hero-wordmark]");
    const root = document.documentElement;
    if (!target) return;
    const set = (onScreen: boolean) => {
      root.dataset.heroLogo = onScreen ? "on" : "off";
    };
    withoutMotion(root, () => set(target.getBoundingClientRect().bottom > HEADER_EDGE_PX));
    const observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting), {
      rootMargin: `-${HEADER_EDGE_PX}px 0px 0px 0px`,
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      withoutMotion(root, () => {
        delete root.dataset.heroLogo;
      });
    };
  }, []);
  return null;
}
