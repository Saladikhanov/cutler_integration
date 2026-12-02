import { describe, expect, it } from "vitest";
import { canUseWordmark3D } from "@/lib/wordmark-3d";

const ok = { reducedMotion: false };

describe("canUseWordmark3D", () => {
  it("allows a browser that reports nothing (Safari, iOS)", () => {
    expect(canUseWordmark3D(ok)).toBe(true);
  });

  it("allows a strong device on 4G", () => {
    expect(
      canUseWordmark3D({
        ...ok,
        saveData: false,
        effectiveType: "4g",
        deviceMemory: 8,
        hardwareConcurrency: 8,
      }),
    ).toBe(true);
  });

  it("blocks reduced motion and Save-Data", () => {
    expect(canUseWordmark3D({ reducedMotion: true })).toBe(false);
    expect(canUseWordmark3D({ ...ok, saveData: true })).toBe(false);
  });

  it("blocks a reported connection below 4G", () => {
    for (const effectiveType of ["slow-2g", "2g", "3g"])
      expect(canUseWordmark3D({ ...ok, effectiveType })).toBe(false);
  });

  it("blocks a reported weak device, but not an unreported one", () => {
    expect(canUseWordmark3D({ ...ok, deviceMemory: 2 })).toBe(false);
    expect(canUseWordmark3D({ ...ok, hardwareConcurrency: 2 })).toBe(false);
    expect(canUseWordmark3D({ ...ok, deviceMemory: 4, hardwareConcurrency: 4 })).toBe(true);
  });
});
