"use client";

import { useEffect, useState } from "react";
import { SanityImage } from "@/components/SanityImage";
import { use3dUpgrade } from "@/components/use3dUpgrade";

type Photo = { image: { asset?: { _ref: string } | null }; alt: string; focus?: string };

const SHOW_MS = 5000;

export function HomePhotoRotation({ photos, className }: { photos: Photo[]; className?: string }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (photos.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % photos.length), SHOW_MS);
    return () => window.clearInterval(timer);
  }, [photos.length]);

  const current = step;
  const upgrade = use3dUpgrade(
    () => import("@/components/HeroPhotoCanvas").then((module) => module.HeroPhotoCanvas),
    photos.length > 1,
  );

  return (
    <div
      data-hero-photo="photos"
      data-current={current}
      data-photo-3d={upgrade.state}
      className={`overflow-hidden bg-surface ${className ?? ""}`.trim()}
    >
      {photos.map((photo, index) => (
        <div
          key={photo.image.asset?._ref ?? index}
          data-i={index}
          aria-hidden={index === current ? undefined : true}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none"
        >
          <SanityImage
            image={photo.image}
            alt={photo.alt}
            width={1200}
            sizes="(min-width: 640px) 22vw, 100vw"
            priority={index === 0}
            fetchPriority={index === 0 ? "high" : "low"}
            quality={60}
            objectPosition={photo.focus}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
      {upgrade.Canvas && <upgrade.Canvas onReady={upgrade.onReady} onFail={upgrade.onFail} />}
    </div>
  );
}
