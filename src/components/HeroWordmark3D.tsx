"use client";

import type { ReactNode } from "react";
import { use3dUpgrade } from "@/components/use3dUpgrade";

/**
 * The home hero's 3D wordmark (specs/003-hero-wordmark-3d). It wraps the flat wordmark (its children) and draws over
 * it in the same box; the flat one is always there first and stays if anything goes wrong. The loading, the gate and
 * the fallback are `use3dUpgrade`; the canvas chunk does the drawing and the frame-rate test, and on `onReady` the
 * stylesheet hides the flat wordmark.
 */
export function HeroWordmark3D({ children }: { children: ReactNode }) {
  const { Canvas, state, onReady, onFail } = use3dUpgrade(() =>
    import("@/components/HeroWordmark3DCanvas").then((module) => module.HeroWordmark3DCanvas),
  );
  return (
    <div className="relative" data-wordmark-3d={state}>
      {/* The flat wordmark (the server-rendered logo): it keeps the one accessible name and is only made transparent. */}
      {children}
      {Canvas && <Canvas onReady={onReady} onFail={onFail} />}
    </div>
  );
}
