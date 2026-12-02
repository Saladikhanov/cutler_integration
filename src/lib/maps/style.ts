import { BLACK, layers, WHITE, type Flavor } from "@protomaps/basemaps";
import type { StyleSpecification } from "maplibre-gl";

export type MapTheme = "light" | "dark";
export type MapLanguage = "uk" | "en";

const light = { bg: "#fefefe", surface: "#f2f2f0", ink: "#222222", muted: "#5a5a5a" } as const;
const dark = { bg: "#222222", surface: "#2c2c2c", ink: "#fefefe", muted: "#a8a8a8" } as const;
export const THEME_COLORS = { light, dark } as const satisfies Record<
  MapTheme,
  Record<string, string>
>;

export const MAP_FONTS = ["Noto Sans Regular", "Noto Sans Medium"] as const;

export const MAP_BOUNDS = [
  [35.006, 48.416],
  [35.106, 48.516],
] as const;

export const MAP_ZOOM = { min: 11, initial: 15, max: 17 } as const;

export function isWithinMapData(lat: number, lng: number): boolean {
  const [[west, south], [east, north]] = MAP_BOUNDS;
  return lng >= west && lng <= east && lat >= south && lat <= north;
}

type Palette = (typeof THEME_COLORS)[MapTheme];

const channel = (hex: string, index: number) =>
  parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);

function mix(from: string, to: string, amount: number): string {
  const part = (index: number) =>
    Math.round(channel(from, index) + (channel(to, index) - channel(from, index)) * amount)
      .toString(16)
      .padStart(2, "0");
  return `#${part(0)}${part(1)}${part(2)}`;
}

const PARKS = /^(park|wood|scrub)_[ab]$|^zoo$/;
const OTHER_AREAS =
  /^(hospital|industrial|school|pedestrian|glacier|sand|beach|aerodrome|military)$/;
const BUILT = /^(buildings|pier|runway)$/;
const MINOR_ROADS = /^(other|minor_service|minor_b)$|^(tunnel|bridges)_(other|minor)$/;
const MAJOR_ROADS = /^(minor_a|link|major|highway)$|^(tunnel|bridges)_(link|major|highway)$/;
const MUTED_LABELS =
  /^(roads_label_minor|roads_label_major|subplace_label|address_label|ocean_label)$/;
const UNHOSTED_FONT = /"Noto Sans (?!Regular"|Medium")[^"]*"/g;

function recolor(key: string, c: Palette): string | undefined {
  const tint = (amount: number) => mix(c.bg, c.ink, amount);
  if (key === "background" || key === "earth") return c.bg;
  if (key.endsWith("_halo")) return c.bg;
  if (key.includes("casing")) return c.bg;
  if (PARKS.test(key)) return c.surface;
  if (OTHER_AREAS.test(key)) return tint(0.03);
  if (key === "water") return tint(0.14);
  if (BUILT.test(key)) return tint(0.09);
  if (MINOR_ROADS.test(key)) return tint(0.12);
  if (MAJOR_ROADS.test(key)) return tint(0.2);
  if (key === "railway") return tint(0.3);
  if (key === "boundaries") return tint(0.35);
  if (key === "city_label") return c.ink;
  if (MUTED_LABELS.test(key)) return c.muted;
  if (key === "state_label" || key === "country_label") return tint(0.45);
  return undefined;
}

function flavorFor(theme: MapTheme): Flavor {
  const base: Flavor = theme === "light" ? WHITE : BLACK;
  const colors = THEME_COLORS[theme];
  return Object.fromEntries(
    Object.entries(base).map(([key, value]) => [
      key,
      typeof value === "string" ? (recolor(key, colors) ?? value) : value,
    ]),
  ) as unknown as Flavor;
}

type Options = {
  theme: MapTheme;
  lang: MapLanguage;
  origin: string;
};

export function buildMapStyle({ theme, lang, origin }: Options): StyleSpecification {
  const drawn = layers("protomaps", flavorFor(theme), { lang }).filter(
    (layer) => !(layer.layout && "icon-image" in layer.layout),
  );
  const layersWithHostedFonts = JSON.parse(
    JSON.stringify(drawn).replace(UNHOSTED_FONT, '"Noto Sans Regular"'),
  ) as StyleSpecification["layers"];

  return {
    version: 8,
    glyphs: `${origin}/map/fonts/{fontstack}/{range}.pbf`,
    sources: {
      protomaps: { type: "vector", url: `pmtiles://${origin}/map/cutler-dnipro.pmtiles` },
    },
    layers: layersWithHostedFonts,
  };
}
