"use client";

import type { ReactNode } from "react";
import { use3dUpgrade } from "@/components/use3dUpgrade";

export function HeroWordmark3D({ children }: { children: ReactNode }) {
  const { Canvas, state, onReady, onFail } = use3dUpgrade(() =>
    import("@/components/HeroWordmark3DCanvas").then((module) => module.HeroWordmark3DCanvas),
  );
  return (
    <div className="relative" data-wordmark-3d={state}>
      {children}
      {Canvas && <Canvas onReady={onReady} onFail={onFail} />}
    </div>
  );
}
