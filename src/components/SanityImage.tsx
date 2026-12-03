import Image from "next/image";
import { imageDimensions, imageUrl } from "@/lib/sanity/image";

type Props = {
  image: { asset?: { _ref: string } | null } | null | undefined;
  alt: string;
  width: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
  quality?: number;
  fetchPriority?: "high" | "low" | "auto";
  native?: boolean;
  maxHeight?: string;
  objectPosition?: string;
};

export function SanityImage({
  image,
  alt,
  width,
  sizes,
  className,
  priority,
  fetchPriority,
  quality,
  native,
  maxHeight,
  objectPosition,
}: Props) {
  const dimensions = imageDimensions(image?.asset?._ref);
  if (!image || !dimensions) return null;
  return (
    <Image
      src={imageUrl(image, width)}
      alt={alt}
      width={dimensions.width}
      height={dimensions.height}
      sizes={sizes}
      className={`select-none ${className ?? ""}`.trim()}
      priority={priority}
      fetchPriority={fetchPriority}
      quality={quality}
      draggable={false}
      style={
        native || objectPosition
          ? {
              ...(native
                ? {
                    maxWidth: dimensions.width,
                    maxHeight: maxHeight
                      ? `min(${dimensions.height}px, ${maxHeight})`
                      : dimensions.height,
                  }
                : {}),
              ...(objectPosition ? { objectPosition } : {}),
            }
          : undefined
      }
    />
  );
}
