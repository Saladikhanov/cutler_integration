"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SanityImage } from "@/components/SanityImage";
import { use3dUpgrade } from "@/components/use3dUpgrade";
import { parseOrder, shuffledOrder } from "@/lib/hero-photos";

type Photo = { image: { asset?: { _ref: string } | null }; alt: string; focus?: string };

const SHOW_MS = 5000;

/**
 * The home hero's pictures, one on top of the other, fading from one to the next in a random order for each visit
 * (so the first picture differs from visit to visit). Which picture shows is set by `data-current` on the container and
 * the stylesheet, so the inline script (`heroPhotosInitScript`) can choose the first one before the first paint; this
 * component then adopts that order and keeps the rotation going. Without scripts the first photo in the Studio shows,
 * and visitors who ask for reduced motion keep the first picture chosen.
 */
export function HomePhotoRotation({ photos, className }: { photos: Photo[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<number[]>(() => photos.map((_, index) => index));
  const [step, setStep] = useState(0);

  // Adopt the order the inline script chose; where it did not run (a client-side navigation) pick one here, before
  // the first paint.
  useLayoutEffect(() => {
    setOrder(
      parseOrder(root.current?.dataset.order, photos.length) ?? shuffledOrder(photos.length),
    );
    setStep(0);
  }, [photos.length]);

  useEffect(() => {
    if (photos.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % photos.length), SHOW_MS);
    return () => window.clearInterval(timer);
  }, [photos.length]);

  const current = order[step] ?? 0;
  // On a capable device the change from one photo to the next is drawn in 3D over these photos (HeroPhotoCanvas).
  const upgrade = use3dUpgrade(
    () => import("@/components/HeroPhotoCanvas").then((module) => module.HeroPhotoCanvas),
    photos.length > 1,
  );

  return (
    <div
      ref={root}
      data-hero-photo="photos"
      data-current={current}
      data-photo-3d={upgrade.state}
      // The inline script may already have set `data-current` and `data-order` before this was hydrated.
      suppressHydrationWarning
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
            objectPosition={photo.focus}
            className="h-full w-full object-cover"
          />
        </div>
      ))}
      {upgrade.Canvas && <upgrade.Canvas onReady={upgrade.onReady} onFail={upgrade.onFail} />}
    </div>
  );
}
