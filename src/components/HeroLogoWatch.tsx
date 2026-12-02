"use client";

import { useEffect } from "react";
import { HEADER_EDGE_PX } from "@/lib/hero-logo";

/**
 * Keeps `data-hero-logo` on the root element ("on" while the home page's giant wordmark is on screen, "off" once it has
 * scrolled away), which the stylesheet uses to hide the header's small logo while the big one is showing. It renders
 * nothing, removes the attribute when the page is left, and without scripts the attribute is never set, so the header
 * logo then always shows.
 */
export function HeroLogoWatch() {
  useEffect(() => {
    const target = document.querySelector("[data-hero-wordmark]");
    const root = document.documentElement;
    if (!target) return;
    const set = (onScreen: boolean) => {
      root.dataset.heroLogo = onScreen ? "on" : "off";
    };
    set(target.getBoundingClientRect().bottom > HEADER_EDGE_PX);
    // The top of the viewport is moved down by the header, so the wordmark counts only while it is below the header.
    const observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting), {
      rootMargin: `-${HEADER_EDGE_PX}px 0px 0px 0px`,
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      delete root.dataset.heroLogo;
    };
  }, []);
  return null;
}
