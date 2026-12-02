import { describe, expect, it } from "vitest";
import { coverTransform, parseObjectPosition } from "@/lib/photo-cover";

describe("coverTransform", () => {
  it("shows the whole picture when the box has its aspect", () => {
    expect(coverTransform(0.75, 0.75, 0.5, 0.5)).toEqual({
      scaleX: 1,
      scaleY: 1,
      offsetX: 0,
      offsetY: 0,
    });
  });

  it("crops the sides of a portrait picture in a narrower box, at the focus point", () => {
    // 3:4 picture in a 1:2 box: the middle two thirds of the width show.
    const centre = coverTransform(0.75, 0.5, 0.5, 0.5);
    expect(centre.scaleX).toBeCloseTo(2 / 3);
    expect(centre.offsetX).toBeCloseTo(1 / 6);
    expect(coverTransform(0.75, 0.5, 0, 0.5).offsetX).toBe(0);
    expect(coverTransform(0.75, 0.5, 1, 0.5).offsetX).toBeCloseTo(1 / 3);
  });

  it("crops the top and bottom of a picture in a wider box, with the focus measured from the top", () => {
    const top = coverTransform(0.75, 1, 0.5, 0);
    expect(top.scaleY).toBeCloseTo(0.75);
    expect(top.offsetY).toBeCloseTo(0.25);
    expect(coverTransform(0.75, 1, 0.5, 1).offsetY).toBe(0);
  });

  it("falls back to the whole picture for a bad aspect", () => {
    expect(coverTransform(0, 1, 0.5, 0.5).scaleX).toBe(1);
  });
});

describe("parseObjectPosition", () => {
  it("reads percentages", () => {
    expect(parseObjectPosition("50% 30%")).toEqual([0.5, 0.3]);
  });
  it("is the middle when it cannot read it", () => {
    expect(parseObjectPosition("center top")).toEqual([0.5, 0.5]);
    expect(parseObjectPosition(undefined)).toEqual([0.5, 0.5]);
  });
});
