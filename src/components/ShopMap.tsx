"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { buttonClasses } from "@/components/Button";
import type { MapLabels } from "@/lib/maps/labels";
import type { MapLanguage } from "@/lib/maps/style";

type Props = {
  lat: number;
  lng: number;
  locale: MapLanguage;
  labels: MapLabels;
  /** What the panel shows until the map is ready, and whenever it cannot be: server-rendered, so it is in the HTML. */
  children: ReactNode;
};

type CanvasProps = Parameters<typeof import("@/components/ShopMapCanvas").ShopMapCanvas>[0];

type State = "idle" | "loading" | "ready" | "saver" | "failed";

/** Whether the visitor's browser asks to save data (not in every browser; absent means no). */
function savesData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

/**
 * The map's loader (specs/002-shop-map-directions, contracts/map-component.md). It fills its panel and only does
 * anything when the panel is within one screen of the viewport and the browser is idle: then it fetches the map code
 * and starts the map. Until then, and whenever the map cannot start (no WebGL, blocked files, a slow network), the
 * panel shows its server-rendered fallback, so nothing looks broken. A visitor who asked to save data gets a button
 * instead. Nothing here is in the page's main bundle: the map code is a separate chunk.
 *
 * It uses a plain dynamic `import()` in an effect and not `next/dynamic`: `ssr: false` works only in Client
 * Components (node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md), and the effect also lets a failed
 * download fall back quietly instead of throwing into an error boundary.
 */
export function ShopMap({ lat, lng, locale, labels, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [Canvas, setCanvas] = useState<ComponentType<CanvasProps> | null>(null);

  // idle -> loading (or saver), once the panel is near the screen and the browser has a moment.
  useEffect(() => {
    const element = root.current;
    if (!element || state !== "idle") return;
    const start = () => setState(savesData() ? "saver" : "loading");
    let idle: number | undefined;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (typeof window.requestIdleCallback === "function")
          idle = window.requestIdleCallback(start, { timeout: 2000 });
        else timer = window.setTimeout(start, 200);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [state]);

  // loading: fetch the map code.
  useEffect(() => {
    if (state !== "loading") return;
    let cancelled = false;
    import("@/components/ShopMapCanvas")
      .then((module) => {
        if (!cancelled) setCanvas(() => module.ShopMapCanvas);
      })
      .catch(() => {
        if (!cancelled) setState("failed");
      });
    return () => {
      cancelled = true;
    };
  }, [state]);

  const showCanvas = Canvas !== null && (state === "loading" || state === "ready");

  return (
    <div ref={root} className="absolute inset-0">
      {showCanvas && (
        // Inert until the map is ready: while the fallback is on top, a hidden canvas must not take keyboard focus.
        <div className="absolute inset-0" inert={state !== "ready"}>
          <Canvas
            lat={lat}
            lng={lng}
            locale={locale}
            labels={labels}
            onReady={() => setState("ready")}
            onFail={() => setState("failed")}
          />
        </div>
      )}
      {state !== "ready" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface p-4 text-center">
          {children}
          {state === "saver" && (
            <button
              type="button"
              className={buttonClasses("secondary", "bg-bg")}
              onClick={() => setState("loading")}
            >
              {labels.show}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
