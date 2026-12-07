"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { buttonClasses } from "@/components/Button";
import type { MapLabels, ParkingSpot } from "@/lib/maps/labels";
import type { MapLanguage } from "@/lib/maps/style";

type Props = {
  lat: number;
  lng: number;
  parking: ParkingSpot[];
  locale: MapLanguage;
  labels: MapLabels;
  children: ReactNode;
};

type CanvasProps = Parameters<typeof import("@/components/ShopMapCanvas").ShopMapCanvas>[0];

type State = "idle" | "loading" | "ready" | "saver" | "failed";

function savesData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

export function ShopMap({ lat, lng, parking, locale, labels, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [Canvas, setCanvas] = useState<ComponentType<CanvasProps> | null>(null);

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
        <div className="absolute inset-0" inert={state !== "ready"}>
          <Canvas
            lat={lat}
            lng={lng}
            parking={parking}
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
