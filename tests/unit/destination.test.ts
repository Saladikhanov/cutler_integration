import { describe, expect, it } from "vitest";
import { getDestination } from "@/lib/maps/destination";

const address = {
  uk: "Ламана 18, Дніпро, 49000, Україна",
  en: "Lamana St 18, Dnipro, 49000, Ukraine",
};

describe("getDestination", () => {
  it("uses a valid coordinates pair", () => {
    expect(getDestination({ geo: { lat: 48.466135, lng: 35.0562421 }, address }, "uk")).toEqual({
      kind: "coords",
      lat: 48.466135,
      lng: 35.0562421,
    });
  });

  it("accepts the edges of the valid ranges", () => {
    expect(getDestination({ geo: { lat: 90, lng: 180 }, address: null }, "en")).toEqual({
      kind: "coords",
      lat: 90,
      lng: 180,
    });
    expect(getDestination({ geo: { lat: -90, lng: -180 }, address: null }, "en")).toEqual({
      kind: "coords",
      lat: -90,
      lng: -180,
    });
  });

  it("ignores a pair with only one number", () => {
    expect(getDestination({ geo: { lat: 48.46, lng: null }, address }, "uk")).toEqual({
      kind: "address",
      text: address.uk,
    });
    expect(getDestination({ geo: { lat: undefined, lng: 35.05 }, address }, "uk")).toEqual({
      kind: "address",
      text: address.uk,
    });
  });

  it("ignores numbers that are not finite or are out of range", () => {
    const bad = [
      { lat: Number.NaN, lng: 35 },
      { lat: 48, lng: Number.POSITIVE_INFINITY },
      { lat: 90.0001, lng: 35 },
      { lat: -90.0001, lng: 35 },
      { lat: 48, lng: 180.0001 },
      { lat: 48, lng: -180.0001 },
      { lat: "48.46" as unknown as number, lng: 35 },
    ];
    for (const geo of bad)
      expect(getDestination({ geo, address }, "en")).toEqual({ kind: "address", text: address.en });
  });

  it("falls back to the address in the visitor's language when there is no valid pair", () => {
    expect(getDestination({ geo: null, address }, "uk")).toEqual({
      kind: "address",
      text: address.uk,
    });
    expect(getDestination({ geo: undefined, address }, "en")).toEqual({
      kind: "address",
      text: address.en,
    });
  });

  it("never falls back to the other language's address", () => {
    expect(getDestination({ geo: null, address: { uk: "Ламана 18" } }, "en")).toBeNull();
  });

  it("is null with neither a pair nor an address", () => {
    expect(getDestination({ geo: null, address: null }, "uk")).toBeNull();
    expect(getDestination({ geo: {}, address: undefined }, "uk")).toBeNull();
  });

  it("treats a blank or whitespace-only address as missing", () => {
    expect(getDestination({ geo: null, address: { uk: "   ", en: "" } }, "uk")).toBeNull();
  });

  it("prefers coordinates over the address", () => {
    expect(getDestination({ geo: { lat: 1, lng: 2 }, address }, "uk")?.kind).toBe("coords");
  });
});
