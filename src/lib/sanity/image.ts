import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { sanityClient } from "./client";

const builder = createImageUrlBuilder(sanityClient);

export function imageUrl(source: SanityImageSource, width: number): string {
  return builder.image(source).width(width).auto("format").fit("max").url();
}

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function shareImageUrl(source: SanityImageSource): string {
  return builder
    .image(source)
    .width(SHARE_IMAGE_SIZE.width)
    .height(SHARE_IMAGE_SIZE.height)
    .fit("crop")
    .format("jpg")
    .url();
}

export type Hotspot = { x?: number | null; y?: number | null } | null | undefined;

export function focusPosition(
  image: { hotspot?: Hotspot } | null | undefined,
  fallback = "50% 30%",
): string {
  const x = image?.hotspot?.x;
  const y = image?.hotspot?.y;
  const valid = (n: unknown): n is number => typeof n === "number" && n >= 0 && n <= 1;
  if (!valid(x) || !valid(y)) return fallback;
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

export function imageDimensions(
  ref: string | null | undefined,
): { width: number; height: number } | null {
  const match = /^image-[A-Za-z0-9]+-(\d+)x(\d+)-[a-z0-9]+$/.exec(ref ?? "");
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}
