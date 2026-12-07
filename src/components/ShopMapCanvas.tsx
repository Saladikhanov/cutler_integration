"use client";

import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { PMTiles, Protocol } from "pmtiles";
import { useEffect, useRef, useState } from "react";
import type { MapLabels, ParkingSpot } from "@/lib/maps/labels";
import {
  buildMapStyle,
  MAP_BOUNDS,
  MAP_ZOOM,
  type MapLanguage,
  type MapTheme,
} from "@/lib/maps/style";

type Props = {
  lat: number;
  lng: number;
  parking: ParkingSpot[];
  locale: MapLanguage;
  labels: MapLabels;
  onReady: () => void;
  onFail: () => void;
};

const GIVE_UP_MS = 12000;

let protocol: Protocol | undefined;

function mapData(origin: string): PMTiles {
  if (!protocol) {
    protocol = new Protocol();
    maplibregl.addProtocol("pmtiles", protocol.tile);
  }
  const archive = new PMTiles(`${origin}/map/cutler-dnipro.pmtiles`);
  protocol.add(archive);
  return archive;
}

function currentTheme(): MapTheme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "dark" || chosen === "light") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const zoomButton =
  "inline-flex size-11 items-center justify-center bg-bg text-ink transition-colors duration-150 hover:bg-ink hover:text-bg active:bg-ink active:text-bg motion-reduce:transition-none";

export function ShopMapCanvas({ lat, lng, parking, locale, labels, onReady, onFail }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef({ labels, onReady, onFail });
  useEffect(() => {
    latest.current = { labels, onReady, onFail };
  });

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let cancelled = false;
    let loaded = false;
    let cleanup: (() => void) | undefined;
    const origin = window.location.origin;

    const start = async () => {
      try {
        await mapData(origin).getHeader();
      } catch {
        if (!cancelled) latest.current.onFail();
        return;
      }
      if (cancelled) return;

      let map: MapLibreMap;
      try {
        map = new maplibregl.Map({
          container: element,
          style: buildMapStyle({ theme: currentTheme(), lang: locale, origin }),
          center: [lng, lat],
          zoom: MAP_ZOOM.initial,
          minZoom: MAP_ZOOM.min,
          maxZoom: MAP_ZOOM.max,
          maxBounds: [[...MAP_BOUNDS[0]], [...MAP_BOUNDS[1]]],
          cooperativeGestures: true,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          locale: {
            "CooperativeGesturesHandler.WindowsHelpText": latest.current.labels.hintScroll,
            "CooperativeGesturesHandler.MacHelpText": latest.current.labels.hintScrollMac,
            "CooperativeGesturesHandler.MobileHelpText": latest.current.labels.hintTouch,
          },
        });
      } catch {
        latest.current.onFail();
        return;
      }
      mapRef.current = map;
      map.touchZoomRotate.disableRotation();
      map.getCanvas().setAttribute("aria-label", latest.current.labels.region);

      const marker = document.createElement("div");
      marker.setAttribute("role", "img");
      marker.setAttribute("aria-label", latest.current.labels.marker);
      marker.style.cssText =
        "position:relative;z-index:2;width:32px;height:32px;background:var(--accent)";
      const letter = document.createElement("div");
      const mask = "url(/brand/logo-c.svg) center / contain no-repeat";
      letter.style.cssText = `position:absolute;inset:16% 27.6%;background:var(--on-accent);mask:${mask};-webkit-mask:${mask}`;
      marker.append(letter);
      new maplibregl.Marker({ element: marker, anchor: "center" }).setLngLat([lng, lat]).addTo(map);

      for (const spot of parking) {
        const pin = document.createElement("div");
        pin.setAttribute("role", "img");
        const name = spot.label
          ? `${latest.current.labels.parking}: ${spot.label}`
          : latest.current.labels.parking;
        pin.setAttribute("aria-label", name);
        pin.title = name;
        pin.textContent = "P";
        pin.style.cssText =
          "z-index:1;display:flex;align-items:center;justify-content:center;width:28px;height:28px;background:var(--ink);color:var(--bg);font:700 15px/1 system-ui,sans-serif";
        new maplibregl.Marker({ element: pin, anchor: "center" })
          .setLngLat([spot.lng, spot.lat])
          .addTo(map);
      }

      const giveUp = window.setTimeout(() => {
        if (!loaded && !cancelled) latest.current.onFail();
      }, GIVE_UP_MS);
      map.once("load", () => {
        if (cancelled) return;
        loaded = true;
        window.clearTimeout(giveUp);
        setReady(true);
        latest.current.onReady();
      });

      const restyle = () => {
        map.setStyle(buildMapStyle({ theme: currentTheme(), lang: locale, origin }));
      };
      const observer = new MutationObserver(restyle);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      const query = window.matchMedia("(prefers-color-scheme: dark)");
      query.addEventListener("change", restyle);

      cleanup = () => {
        window.clearTimeout(giveUp);
        observer.disconnect();
        query.removeEventListener("change", restyle);
        map.remove();
        mapRef.current = null;
      };
    };
    void start();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [lat, lng, parking, locale]);

  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />
      {ready && (
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          <button
            type="button"
            aria-label={labels.zoomIn}
            className={zoomButton}
            onClick={() => mapRef.current?.zoomIn()}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" className="size-4">
              <path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={labels.zoomOut}
            className={zoomButton}
            onClick={() => mapRef.current?.zoomOut()}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" className="size-4">
              <path d="M2 7h12v2H2z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
