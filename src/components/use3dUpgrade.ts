"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { canUseWordmark3D, getConnection, readWordmarkSignals } from "@/lib/wordmark-3d";

/** What every 3D canvas component is given: tell the page when it is showing, and when it cannot. */
export type Upgrade3dProps = {
  /** The 3D version has passed its frame-rate test and is on screen: the flat version may be hidden. */
  onReady: () => void;
  /** 3D cannot start, is lost, or runs too slowly: the flat version stays (or comes back) for this page view. */
  onFail: () => void;
};

type State = "flat" | "loading" | "ready";

/**
 * The shared loader for the site's 3D upgrades (specs/003-hero-wordmark-3d). The flat version is always there first. This
 * decides from the cheap signals the browser gives (Save-Data, a reported slow connection or weak device, reduced
 * motion), waits for the page to load and the browser to be idle, and only then fetches the 3D code as a separate
 * chunk with a plain dynamic `import()` in an effect (as in `ShopMap`), so a failed download falls back quietly instead
 * of throwing into an error boundary. The canvas it returns tells us through `onReady` or `onFail`; once it has failed,
 * or the visitor turns on reduced motion or data saving while the page is open, the flat version is back for good on
 * this page view.
 */
export function use3dUpgrade(
  load: () => Promise<ComponentType<Upgrade3dProps>>,
  enabled = true,
): {
  Canvas: ComponentType<Upgrade3dProps> | null;
  state: State;
  onReady: () => void;
  onFail: () => void;
} {
  const [state, setState] = useState<State>("flat");
  const [failed, setFailed] = useState(false);
  const [Canvas, setCanvas] = useState<ComponentType<Upgrade3dProps> | null>(null);
  const loader = useRef(load);
  // The canvas component, once it has been downloaded: set when the page is shown again after a visit to another page.
  const loaded = useRef<ComponentType<Upgrade3dProps> | null>(null);
  useEffect(() => {
    loader.current = load;
  });

  // flat -> loading, once the page has loaded and the browser has a moment.
  useEffect(() => {
    if (!enabled || failed || !canUseWordmark3D(readWordmarkSignals())) return;
    // The page is back from another one (its effects run again, its state was kept) and the canvas starts afresh: show
    // the flat wordmark until it has passed its test again, and do not download it a second time.
    if (loaded.current) {
      setState("loading");
      return;
    }
    let cancelled = false;
    let idle: number | undefined;
    let timer: number | undefined;
    const start = () => {
      if (cancelled || !canUseWordmark3D(readWordmarkSignals())) return;
      loader
        .current()
        .then((component) => {
          if (cancelled) return;
          loaded.current = component;
          setCanvas(() => component);
          // Never take "ready" back: when the page comes back from another one the canvas may already have passed its
          // test by the time this download resolves, and the flat version must not show behind it again.
          setState((current) => (current === "ready" ? current : "loading"));
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    const whenLoaded = () => {
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(start, { timeout: 3000 });
      else timer = window.setTimeout(start, 1500);
    };
    if (document.readyState === "complete") whenLoaded();
    else window.addEventListener("load", whenLoaded, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenLoaded);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [enabled, failed]);

  // Back to flat if the visitor turns on reduced motion or data saving while the page is open.
  useEffect(() => {
    if (state === "flat") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = getConnection();
    const check = () => {
      if (!canUseWordmark3D(readWordmarkSignals())) setFailed(true);
    };
    motion.addEventListener("change", check);
    connection?.addEventListener?.("change", check);
    return () => {
      motion.removeEventListener("change", check);
      connection?.removeEventListener?.("change", check);
    };
  }, [state]);

  const active = enabled && !failed && Canvas !== null && state !== "flat";
  return {
    Canvas: active ? Canvas : null,
    state: active ? state : "flat",
    onReady: () => setState("ready"),
    onFail: () => {
      setFailed(true);
      setState("flat");
    },
  };
}
