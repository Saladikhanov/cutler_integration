import { describe, expect, it } from "vitest";
import { focusPosition, imageDimensions } from "@/lib/sanity/image";

describe("imageDimensions", () => {
  it("reads the size from an image asset id", () => {
    expect(imageDimensions("image-8f3a9c1d2e4b5a6978-600x800-jpg")).toEqual({
      width: 600,
      height: 800,
    });
    expect(imageDimensions("image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-webp")).toEqual({
      width: 2000,
      height: 3000,
    });
  });

  it("returns null for anything that is not an image id", () => {
    expect(imageDimensions(null)).toBeNull();
    expect(imageDimensions(undefined)).toBeNull();
    expect(imageDimensions("")).toBeNull();
    expect(imageDimensions("file-abc-pdf")).toBeNull();
    expect(imageDimensions("image-abc-widthxheight-jpg")).toBeNull();
  });
});

describe("focusPosition", () => {
  it("uses the owner's focus point as an object-position, in whole percent", () => {
    expect(focusPosition({ hotspot: { x: 0.36, y: 0.4 } })).toBe("36% 40%");
    expect(focusPosition({ hotspot: { x: 0.5, y: 0.5 } })).toBe("50% 50%");
    expect(focusPosition({ hotspot: { x: 0.123456, y: 0.987654 } })).toBe("12% 99%");
  });

  it("accepts the edges of the picture", () => {
    expect(focusPosition({ hotspot: { x: 0, y: 1 } })).toBe("0% 100%");
  });

  it("falls back to the default when there is no usable focus point", () => {
    expect(focusPosition(null)).toBe("50% 30%");
    expect(focusPosition({})).toBe("50% 30%");
    expect(focusPosition({ hotspot: null })).toBe("50% 30%");
    expect(focusPosition({ hotspot: { x: 0.4 } })).toBe("50% 30%");
    expect(focusPosition({ hotspot: { x: 0.4, y: null } })).toBe("50% 30%");
  });

  it("ignores values outside the picture, so a stray number cannot push it out of its frame", () => {
    expect(focusPosition({ hotspot: { x: -0.1, y: 0.4 } })).toBe("50% 30%");
    expect(focusPosition({ hotspot: { x: 0.4, y: 1.5 } })).toBe("50% 30%");
    expect(focusPosition({ hotspot: { x: Number.NaN, y: 0.4 } })).toBe("50% 30%");
  });

  it("takes another fallback when asked", () => {
    expect(focusPosition(null, "50% 50%")).toBe("50% 50%");
  });
});
