import { describe, expect, it } from "vitest";
import type { Destination } from "@/lib/maps/destination";
import { directionsLinks } from "@/lib/maps/directions";

const coords: Destination = { kind: "coords", lat: 48.466135, lng: 35.0562421 };
const address: Destination = { kind: "address", text: "Ламана 18, Дніпро, 49000, Україна" };
// The address above, percent-encoded by an independent implementation (not the code under test).
const ENCODED =
  "%D0%9B%D0%B0%D0%BC%D0%B0%D0%BD%D0%B0%2018%2C%20%D0%94%D0%BD%D1%96%D0%BF%D1%80%D0%BE%2C%2049000%2C%20%D0%A3%D0%BA%D1%80%D0%B0%D1%97%D0%BD%D0%B0";

describe("directionsLinks", () => {
  it("gives exactly three links in order: Google Maps, Apple Maps, Waze", () => {
    expect(directionsLinks(coords).map((link) => link.id)).toEqual([
      "maps_google",
      "maps_apple",
      "maps_waze",
    ]);
  });

  it("builds the three links from coordinates", () => {
    expect(directionsLinks(coords)).toEqual([
      {
        id: "maps_google",
        href: "https://www.google.com/maps/dir/?api=1&destination=48.466135%2C35.0562421",
      },
      {
        id: "maps_apple",
        href: "https://maps.apple.com/directions?destination=48.466135%2C35.0562421",
      },
      {
        id: "maps_waze",
        href: "https://waze.com/ul?ll=48.466135%2C35.0562421&navigate=yes",
      },
    ]);
  });

  it("builds the three links from an address, percent-encoded, with Waze searching it", () => {
    expect(directionsLinks(address)).toEqual([
      { id: "maps_google", href: `https://www.google.com/maps/dir/?api=1&destination=${ENCODED}` },
      { id: "maps_apple", href: `https://maps.apple.com/directions?destination=${ENCODED}` },
      { id: "maps_waze", href: `https://waze.com/ul?q=${ENCODED}&navigate=yes` },
    ]);
  });

  it("encodes characters that would break a query string", () => {
    const [google] = directionsLinks({ kind: "address", text: "A & B #1?x=y" });
    expect(google.href).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=A%20%26%20B%20%231%3Fx%3Dy",
    );
  });

  it("returns no links without a destination", () => {
    expect(directionsLinks(null)).toEqual([]);
  });

  it("never sends a start point, travel mode or turn-by-turn flag", () => {
    for (const destination of [coords, address]) {
      for (const { href } of directionsLinks(destination)) {
        for (const word of ["origin", "source", "travelmode", "dir_action", "mode"])
          expect(href, `${word} in ${href}`).not.toContain(word);
      }
    }
  });

  it("writes coordinates with a plain dot and at most 7 decimals, without trailing zeros", () => {
    const [google] = directionsLinks({ kind: "coords", lat: 48.4661350000001, lng: 35.05 });
    expect(google.href).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=48.466135%2C35.05",
    );
    const [whole] = directionsLinks({ kind: "coords", lat: 48, lng: -35 });
    expect(whole.href).toBe("https://www.google.com/maps/dir/?api=1&destination=48%2C-35");
    const [tiny] = directionsLinks({ kind: "coords", lat: 0.00000001, lng: 0 });
    expect(tiny.href).toBe("https://www.google.com/maps/dir/?api=1&destination=0%2C0");
  });
});
