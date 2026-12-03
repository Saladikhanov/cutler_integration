"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { canUseWordmark3D, getConnection, readWordmarkSignals } from "@/lib/wordmark-3d";

export type Upgrade3dProps = {
  onReady: () => void;
  onFail: () => void;
};

const FALLBACK_MS = 1000;

type State = "flat" | "loading" | "ready";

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
  const loaded = useRef<ComponentType<Upgrade3dProps> | null>(null);
  useEffect(() => {
    loader.current = load;
  });

  useEffect(() => {
    if (!enabled || failed || !canUseWordmark3D(readWordmarkSignals())) return;
    if (loaded.current) {
      setState("loading");
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    const start = () => {
      if (cancelled || !canUseWordmark3D(readWordmarkSignals())) return;
      loader
        .current()
        .then((component) => {
          if (cancelled) return;
          loaded.current = component;
          setCanvas(() => component);
          setState((current) => (current === "ready" ? current : "loading"));
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    const triggers = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;
    const stopWaiting = () => {
      triggers.forEach((name) => window.removeEventListener(name, onSignal));
      if (timer !== undefined) window.clearTimeout(timer);
    };
    const onSignal = () => {
      stopWaiting();
      start();
    };
    const whenLoaded = () => {
      triggers.forEach((name) =>
        window.addEventListener(name, onSignal, { once: true, passive: true }),
      );
      timer = window.setTimeout(onSignal, FALLBACK_MS);
    };
    if (document.readyState === "complete") whenLoaded();
    else window.addEventListener("load", whenLoaded, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenLoaded);
      stopWaiting();
    };
  }, [enabled, failed]);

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
