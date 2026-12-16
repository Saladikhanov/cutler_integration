"use client";

import { useLayoutEffect } from "react";
import { holdInstant, watchArrival } from "@/lib/arrival";
import { HEADER_EDGE_PX, HEADER_TOP_PX } from "@/lib/hero-logo";

export function HeroLogoWatch() {
  useLayoutEffect(() => {
    const target = document.querySelector("[data-hero-wordmark]");
    const root = document.documentElement;
    if (!target) return;
    const set = (onScreen: boolean) => {
      root.dataset.heroLogo = onScreen ? "on" : "off";
    };
    const setTop = () => root.toggleAttribute("data-header-top", window.scrollY <= HEADER_TOP_PX);
    const stop = watchArrival(() => {
      set(target.getBoundingClientRect().bottom > HEADER_EDGE_PX);
      setTop();
    });
    window.addEventListener("scroll", setTop, { passive: true });
    const observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting), {
      rootMargin: `-${HEADER_EDGE_PX}px 0px 0px 0px`,
    });
    observer.observe(target);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("scroll", setTop);
      root.removeAttribute("data-header-top");
      holdInstant(100);
      delete root.dataset.heroLogo;
    };
  }, []);
  return null;
}
