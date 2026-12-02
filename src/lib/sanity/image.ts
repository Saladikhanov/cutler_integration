import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { sanityClient } from "./client";

const builder = createImageUrlBuilder(sanityClient);

/** A Sanity image as a CDN URL of the given width, in a modern format. */
export function imageUrl(source: SanityImageSource, width: number): string {
  return builder.image(source).width(width).auto("format").fit("max").url();
}

/** A focus point as the Studio stores it: the centre of the part that matters, as fractions of the width and height. */
export type Hotspot = { x?: number | null; y?: number | null } | null | undefined;

/**
 * The CSS `object-position` for an image that is cropped to fit (`object-cover`): the owner's focus point from the
 * Studio when there is a valid one, so the part that matters stays in view, else `fallback`. Percentages only, and only
 * for numbers from 0 to 1, so a stray value can never push the picture out of its frame.
 */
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

/**
 * The pixel size of a Sanity image, read from its asset id (`image-<hash>-<width>x<height>-<format>`), so an
 * image can be rendered with explicit dimensions and cause no layout shift. Null when the id is not an image id.
 */
export function imageDimensions(
  ref: string | null | undefined,
): { width: number; height: number } | null {
  const match = /^image-[A-Za-z0-9]+-(\d+)x(\d+)-[a-z0-9]+$/.exec(ref ?? "");
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}
