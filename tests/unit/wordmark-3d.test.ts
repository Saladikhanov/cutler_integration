import { describe, expect, it } from "vitest";
import { canUseWordmark3D } from "@/lib/wordmark-3d";

describe("canUseWordmark3D", () => {
  it("allows a browser that reports nothing (Safari, iOS)", () => {
    expect(canUseWordmark3D({})).toBe(true);
  });

  it("allows a strong device", () => {
    expect(canUseWordmark3D({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe(true);
  });

  it("blocks a reported weak device, but not an unreported one", () => {
    expect(canUseWordmark3D({ deviceMemory: 2 })).toBe(false);
    expect(canUseWordmark3D({ hardwareConcurrency: 2 })).toBe(false);
    expect(canUseWordmark3D({ deviceMemory: 4, hardwareConcurrency: 4 })).toBe(true);
  });
});
