import { describe, expect, it } from "vitest";
import { getParkingPlaces } from "@/lib/maps/parking";

const spotsText = (count: number) => `${count} spots`;
const inside = { lat: 48.46615670838032, lng: 35.05607406195713 };

describe("getParkingPlaces", () => {
  it("returns nothing when there are no places", () => {
    expect(getParkingPlaces(undefined, "en", spotsText)).toEqual([]);
    expect(getParkingPlaces(null, "en", spotsText)).toEqual([]);
    expect(getParkingPlaces([], "en", spotsText)).toEqual([]);
  });

  it("keeps a place inside the map area and labels it with its spot count", () => {
    expect(getParkingPlaces([{ _key: "a", ...inside, spots: 3 }], "en", spotsText)).toEqual([
      { id: "a", ...inside, spots: 3, label: "3 spots" },
    ]);
  });

  it("puts the name in the visitor's language before the count", () => {
    const place = { _key: "a", ...inside, spots: 3, name: { uk: "Двір", en: "Courtyard" } };
    expect(getParkingPlaces([place], "uk", spotsText)[0]?.label).toBe("Двір, 3 spots");
    expect(getParkingPlaces([place], "en", spotsText)[0]?.label).toBe("Courtyard, 3 spots");
  });

  it("has no label when there is neither a name nor a spot count", () => {
    expect(getParkingPlaces([{ _key: "a", ...inside }], "en", spotsText)).toEqual([
      { id: "a", ...inside, spots: null, label: null },
    ]);
  });

  it("ignores a spot count that is not positive", () => {
    expect(getParkingPlaces([{ _key: "a", ...inside, spots: 0 }], "en", spotsText)[0]?.spots).toBe(
      null,
    );
  });

  it("drops places outside the map area or without a full position", () => {
    const places = [
      { _key: "far", lat: 50.45, lng: 30.52, spots: 2 },
      { _key: "half", lat: 48.466, spots: 2 },
      { _key: "empty", lat: null, lng: null },
      { _key: "ok", ...inside, spots: 1 },
    ];
    expect(getParkingPlaces(places, "en", spotsText).map((place) => place.id)).toEqual(["ok"]);
  });
});
