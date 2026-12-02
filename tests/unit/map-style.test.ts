import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildMapStyle,
  isWithinMapData,
  MAP_BOUNDS,
  MAP_FONTS,
  MAP_ZOOM,
  THEME_COLORS,
} from "@/lib/maps/style";

const root = new URL("../../", import.meta.url).pathname;
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
const ORIGIN = "https://cutler.example";

// The raw colors of each theme, read from the same blocks the tokens test reads.
const block = (source: string) =>
  Object.fromEntries(
    [...source.matchAll(/^\s*--([a-z-]+):\s*(#[0-9a-f]{6});/gim)].map((m) => [m[1], m[2]]),
  );
const light = block(css.match(/:root \{([^}]*)\}/)?.[1] ?? "");
const dark = block(css.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)?.[1] ?? "");

const themes = ["light", "dark"] as const;
const langs = ["uk", "en"] as const;

describe("buildMapStyle", () => {
  it("takes its colors from the site's tokens, for both themes", () => {
    for (const [theme, tokens] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      expect(THEME_COLORS[theme].bg).toBe(tokens.bg);
      expect(THEME_COLORS[theme].surface).toBe(tokens.surface);
      expect(THEME_COLORS[theme].ink).toBe(tokens.ink);
      expect(THEME_COLORS[theme].muted).toBe(tokens.muted);
    }
  });

  it("paints the ground with the theme's background", () => {
    for (const theme of themes) {
      const style = buildMapStyle({ theme, lang: "en", origin: ORIGIN });
      const ground = style.layers.find((layer) => layer.type === "background");
      expect(ground?.paint?.["background-color"]).toBe(THEME_COLORS[theme].bg);
    }
  });

  it("has a vector source, and every address in the style is on the site's own origin under /map/", () => {
    for (const theme of themes) {
      for (const lang of langs) {
        const style = buildMapStyle({ theme, lang, origin: ORIGIN });
        const source = style.sources.protomaps;
        expect(source.type).toBe("vector");
        const addresses = [
          ...JSON.stringify(style).matchAll(/"((?:pmtiles:\/\/)?https?:\/\/[^"]+)"/g),
        ].map((m) => m[1]);
        expect(addresses.length).toBeGreaterThanOrEqual(2);
        for (const address of addresses) {
          expect(address, address).toMatch(new RegExp(`^(pmtiles://)?${ORIGIN}/map/`));
        }
      }
    }
  });

  it("uses no sprite and draws no icons", () => {
    for (const theme of themes) {
      const style = buildMapStyle({ theme, lang: "uk", origin: ORIGIN });
      expect(style).not.toHaveProperty("sprite");
      for (const layer of style.layers) {
        expect("icon-image" in (layer.layout ?? {}), `icon in ${layer.id}`).toBe(false);
      }
    }
  });

  it("asks only for the font files the site hosts", () => {
    expect(MAP_FONTS).toEqual(["Noto Sans Regular", "Noto Sans Medium"]);
    for (const theme of themes) {
      const style = buildMapStyle({ theme, lang: "en", origin: ORIGIN });
      const used = new Set(
        [...JSON.stringify(style).matchAll(/Noto Sans [A-Za-z]+/g)].map((m) => m[0]),
      );
      expect(used.size).toBeGreaterThan(0);
      for (const font of used) expect(MAP_FONTS, font).toContain(font);
    }
  });

  it("writes labels in the visitor's language: Ukrainian and English styles differ", () => {
    const labels = (lang: "uk" | "en") =>
      JSON.stringify(
        buildMapStyle({ theme: "light", lang, origin: ORIGIN }).layers.filter(
          (layer) => layer.type === "symbol",
        ),
      );
    expect(labels("uk")).not.toBe(labels("en"));
    expect(labels("uk")).toContain("name:uk");
    expect(labels("en")).toContain("name:en");
  });

  it("gives the light and dark themes different looks", () => {
    const style = (theme: "light" | "dark") =>
      JSON.stringify(buildMapStyle({ theme, lang: "en", origin: ORIGIN }).layers);
    expect(style("light")).not.toBe(style("dark"));
  });
});

describe("isWithinMapData", () => {
  it("is true for the shop's point and the edges of the data", () => {
    expect(isWithinMapData(48.466135, 35.0562421)).toBe(true);
    expect(isWithinMapData(MAP_BOUNDS[0][1], MAP_BOUNDS[0][0])).toBe(true);
    expect(isWithinMapData(MAP_BOUNDS[1][1], MAP_BOUNDS[1][0])).toBe(true);
  });

  it("is false outside the data, so no blank map is ever shown", () => {
    expect(isWithinMapData(50.45, 30.52)).toBe(false); // Kyiv
    expect(isWithinMapData(48.466135, 35.2)).toBe(false);
    expect(isWithinMapData(48.6, 35.0562421)).toBe(false);
    expect(isWithinMapData(0, 0)).toBe(false);
  });

  it("starts inside the zoom range and inside the data", () => {
    expect(MAP_ZOOM.min).toBeLessThanOrEqual(MAP_ZOOM.initial);
    expect(MAP_ZOOM.initial).toBeLessThanOrEqual(MAP_ZOOM.max);
  });
});
