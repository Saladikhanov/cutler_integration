# The map data

The map in the contact section (specs/002-shop-map-directions) is drawn from files that live in this repository and are served from the site's own address. No other party sees the visitor, nothing is set in the browser, and there is no account, key or fee.

## What is in `public/map/`

| File | What it is |
| --- | --- |
| `cutler-dnipro.pmtiles` | A cut-out of the Protomaps basemap around Dnipro: vector map tiles in one file, read with range requests. About 4.6 MB. |
| `fonts/Noto Sans Regular/*.pbf`, `fonts/Noto Sans Medium/*.pbf` | The label glyphs the map style asks for: Latin (`0-255`), Cyrillic (`1024-1279`, which holds і ї є ґ) and `512-767`, which holds the modifier apostrophe (U+02BC) that Ukrainian street names such as "В'ячеслава" use. About 1 MB in all, fetched by a visitor only when a label needs a range. |
| `fonts/OFL.txt` | The SIL Open Font License that the fonts come with. It must stay next to them. |

## Where it came from (the values used on 2026-12-02)

- **Map data**: the Protomaps daily build `20261202.pmtiles` (Protomaps basemap v4.15.2), built from OpenStreetMap data replicated up to 2026-12-02 04:00 UTC. Source list: `https://maps.protomaps.com/builds`.
- **How it was cut**: `pmtiles extract https://build.protomaps.com/20261202.pmtiles cutler-dnipro.pmtiles --bbox=35.006,48.416,35.106,48.516 --maxzoom=15` with `go-pmtiles` v1.31.2 (`go-pmtiles-1.31.2_Darwin_arm64.zip`, SHA-256 `40528f7f616fcbf91207cd48c8fc023d213f6d86c0cbf1f748732803d1880f3d`, checked against GitHub's reported digest before it was run).
- **Result**: 206 tiles, zoom 0 to 15, 4,813,683 bytes, SHA-256 `72e053c0962323ae9a5d82c2262a4161da9e05bd7b5126b5866d648480ad51bf`; `pmtiles verify` passed.
- **Area**: the shop's point plus and minus 0.05 degrees (about 5 km). The area in code is `MAP_BOUNDS` in `src/lib/maps/style.ts`; it must match the file's header (`pmtiles show public/map/cutler-dnipro.pmtiles`).
- **Fonts**: `Noto Sans Regular` and `Noto Sans Medium`, ranges `0-255`, `512-767` and `1024-1279`, pre-built glyph files from `https://protomaps.github.io/basemaps-assets/fonts/`, under the SIL Open Font License (`512-767` was added on 2026-12-02 for the Ukrainian apostrophe).

## Rules

- **Attribution is required** by the OpenStreetMap licence (ODbL): "© OpenStreetMap contributors" with a link to `https://www.openstreetmap.org/copyright`, visible near the map. It is shown as text under the map in `ShopMapPanel`, so it stays when the map does not load. Do not remove it. A Protomaps credit is optional (their download page asks only for OpenStreetMap attribution) and is not shown.
- **Missing characters**: if a label ever drops a character, check the browser's network log for a 404 on a `.pbf` font file. The range it names (for example `8192-8447`, which holds the curly apostrophe U+2019 and typographic dashes) can be fetched from `https://protomaps.github.io/basemaps-assets/fonts/` for both fontstacks and added under `public/map/fonts/`.
- **Budgets**: the committed data file at most 6 MB; the map code at most 320 KB gzipped, as its own chunk that no page names; a first map view fetches at most about 450 KB of map data and fonts (measured by hand). `npm run build && npm run check:map` checks them (and CI runs it).
- **No map outside the data**: if the shop's coordinates ever fall outside `MAP_BOUNDS`, the map is not shown (the directions still work). Cut a new file first.

## Refreshing the data

City streets change slowly; once a year is plenty, or when the shop moves.

1. Download the `go-pmtiles` release for your machine from `https://github.com/protomaps/go-pmtiles/releases` into an empty folder outside this repository, and check its SHA-256 against the digest GitHub reports for that file.
2. Pick the newest build at `https://maps.protomaps.com/builds`, then run `pmtiles extract` as above (a dry run first with `--dry-run` shows the size). Keep the result under 6 MB, lowering `--maxzoom` or shrinking `--bbox` if not.
3. Replace `public/map/cutler-dnipro.pmtiles`, update the values in this page, run `npm run build && npm run check:map`, and look at the map in both themes and both languages.
4. If the style package (`@protomaps/basemaps`) moves to a new major version, check that it still supports the build's data version (its docs say which).

## Changing the shop's point

The point is the owner's, in the Studio: **Shop details, Map position**. Use the place pin of the owner's own map listing, not the centre of a map view: the two can differ by hundreds of metres (on 2026-12-02 the first value entered was about 190 m off). Enter both numbers or neither. The change reaches the site when the Studio publishes; no code change is needed.
