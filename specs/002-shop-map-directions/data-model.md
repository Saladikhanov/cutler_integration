# Data model: Shop map and directions

**Date**: 2026-12-02 | **Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md)

The first delivery added no content type and no field: it reads what the shop details already hold. **Update 2026-12-07**: one field is added, `parkingSpots`, described below.

## Parking places (added 2026-12-07)

`parkingSpots` is an array in the shop details, each item of type `parkingPlace`:

| Field | Rules |
|---|---|
| `name` | Optional, localized (both languages or neither). |
| `spots` | Optional whole number, at least 1: how many cars fit. Shown on the marker and in the legend. |
| `lat`, `lng` | Required, within -90 to 90 and -180 to 180. The site shows the place only when it lies within the map data. |

## Shop location (read from the existing shop details)

| Field | Source | Rules |
|---|---|---|
| `geo.lat`, `geo.lng` | Studio, shop details, "Map position" (exists, empty today) | Both numbers or neither. Latitude -90 to 90, longitude -180 to 180 (exists). **New**: a rule that a half-filled pair is an error in the Studio. The site also ignores an incomplete or out-of-range pair when reading. |
| `address` | Studio, shop details, localized (uk and en) | Owner-confirmed. Used as text, and as the destination only when coordinates are missing. |
| `mapUrl` | Studio, shop details (the owner's own map link) | Unchanged. Still shown as "Open in maps" and used as the fallback link inside the map panel. |

### Derived value: the destination

`destination` is computed once per page render, not stored:

- `{ kind: "coords", lat, lng }` when a valid pair exists;
- `{ kind: "address", text }` when there is no pair but there is an address in the visitor's language;
- `null` when neither exists. Then the map and the directions action are not rendered (FR-010).

## Navigation app choice (code constant, not content)

| App | Id (also the analytics value) | Name shown | Link built from |
|---|---|---|---|
| Google Maps | `maps_google` | "Google Maps" | `destination` |
| Apple Maps | `maps_apple` | "Apple Maps" | `destination` |
| Waze | `maps_waze` | "Waze" | `destination` |

The three names are proper names, so they are not translated. The group label and everything else around them are interface copy in the message files (uk and en).

## Map style (derived, not stored)

Built in code from two colour sets taken from the site's tokens (light, dark) and the visitor's language (`uk` or `en`). Never saved anywhere.

## Static assets (in the repository, under `public/map/`)

| Asset | Purpose | Notes |
|---|---|---|
| `cutler-dnipro.pmtiles` | The extracted map data around Dnipro | At most 6 MB; read with range requests; refreshed rarely; carries OpenStreetMap data under ODbL |
| `fonts/<fontstack>/<range>.pbf` | Label glyphs for Latin and Cyrillic | A handful of ranges for three Noto Sans fontstacks |

## State of the map (client only)

`idle` (panel reserved, not yet near the viewport) → `loading` → `ready`, or `failed` (any error), or `saver` (waiting for the visitor to ask for the map). `failed` and `saver` show the fallback panel. No state leaves the browser.
