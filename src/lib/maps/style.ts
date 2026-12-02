import { BLACK, layers, WHITE, type Flavor } from "@protomaps/basemaps";
import type { StyleSpecification } from "maplibre-gl";

export type MapTheme = "light" | "dark";
export type MapLanguage = "uk" | "en";

/**
 * The raw colors of the site's two themes, the same values as the tokens in `src/app/globals.css` (a unit test keeps
 * them equal). Every color on the map is one of these or a mix of two, so the map reads as part of the site.
 */
const light = { bg: "#fefefe", surface: "#f2f2f0", ink: "#222222", muted: "#5a5a5a" } as const;
const dark = { bg: "#222222", surface: "#2c2c2c", ink: "#fefefe", muted: "#a8a8a8" } as const;
// Shorthand keys: the tokens test scans source for the Tailwind dark variant, and `dark` as an object key would match it.
export const THEME_COLORS = { light, dark } as const satisfies Record<
  MapTheme,
  Record<string, string>
>;

/** The only font files the site hosts under `public/map/fonts/` (Latin and Cyrillic ranges of each). */
export const MAP_FONTS = ["Noto Sans Regular", "Noto Sans Medium"] as const;

/** The area the committed map data covers (longitude and latitude, west-south then east-north), from its header. */
export const MAP_BOUNDS = [
  [35.006, 48.416],
  [35.106, 48.516],
] as const;

/** The data stops at zoom 15; vector tiles overzoom crisply, so visitors can go two levels closer. */
export const MAP_ZOOM = { min: 11, initial: 15, max: 17 } as const;

/** Whether the map data covers a point. Outside it the map would be blank, so no map is shown (directions still work). */
export function isWithinMapData(lat: number, lng: number): boolean {
  const [[west, south], [east, north]] = MAP_BOUNDS;
  return lng >= west && lng <= east && lat >= south && lat <= north;
}

type Palette = (typeof THEME_COLORS)[MapTheme];

const channel = (hex: string, index: number) =>
  parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);

/** `amount` (0 to 1) of `to` mixed into `from`; both are `#rrggbb`. */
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

/** Recolors one entry of a Protomaps flavor by what it draws; nothing is left in the library's own colors. */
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
  /** The site's origin (`https://...`), so every address in the style is on the site's own domain. */
  origin: string;
};

/**
 * The map style: the Protomaps basemap layers recolored from the site's tokens, with labels in the visitor's language.
 * Everything it loads is on the site's own origin under `/map/` (the map data and the label fonts), so no other
 * party sees the visitor. There is no sprite: the layers that draw icons (one-way arrows, road shields) are left out,
 * which keeps the map quiet and removes a whole kind of file. Only regular and medium Noto Sans are hosted.
 */
export function buildMapStyle({ theme, lang, origin }: Options): StyleSpecification {
  const drawn = layers("protomaps", flavorFor(theme), { lang }).filter(
    (layer) => !(layer.layout && "icon-image" in layer.layout),
  );
  const layersWithHostedFonts = JSON.parse(
    // Any font the site does not host (italic, and the fonts for scripts that never occur here) becomes regular.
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
