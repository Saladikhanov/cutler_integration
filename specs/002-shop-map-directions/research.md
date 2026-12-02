# Research: Shop map and directions

**Date**: 2026-12-02 | **Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

Every figure below was read from the source named beside it on 2026-12-02, not recalled. Things that could not be verified in this session are listed as **Verify** items and carried into [quickstart.md](quickstart.md).

## D1. Map engine: MapLibre GL JS, pinned to the 5.x line

- **Decision**: `maplibre-gl` at `5.24.x` (npm tag `latest-5`), loaded only in the browser, only when the map is about to be seen.
- **Need (constitution II)**: the spec asks for a map that matches the site's own palette in the light and dark themes, with one neon marker. Only a vector map whose style we control can do that. A third-party embed or raster tiles cannot be restyled.
- **Why 5.x and not 6.x**: npm `latest` is `6.20.0` (published 2026-11-27); `latest-5` is `5.24.1` (2026-11-11). Measured from the published files (gzip -9): v5.24.1 is a single 276 KB file with the worker inlined; v6.20.0 is 301 KB of main code plus a 159 KB worker, about 460 KB. For a marketing site where speed is a stated priority (constitution VII), v5 is roughly 40% lighter. v5 is still tagged and maintained. Revisit v6 when its size falls or v5 stops receiving fixes.
- **Cooperative gestures** exist in the v5 and v6 builds (`cooperativeGestures` option). On touch, one finger scrolls the page and two fingers move the map; with a mouse, a modifier plus scroll zooms. This satisfies FR-007. MapLibre emits an event when a gesture is blocked, and the hint texts can be localized through the `locale` option.
- **Alternatives considered**:
  - A static map image: simplest and no JavaScript, but the developer chose an interactive map (2026-12-02).
  - Leaflet with raster tiles: lighter, but raster tiles cannot be recoloured to the site's palette (only filtered), and open tile servers limit production use.
  - Google's map embed: its colours cannot be changed, and it sets cookies and loads Google scripts, which conflicts with FR-012 and the consent banner.

## D2. Map data: a self-hosted Protomaps extract (PMTiles), no third-party requests

- **Decision**: cut a region around Dnipro out of the Protomaps basemap with the `pmtiles extract` command, commit the single file under `public/map/`, and let the browser read it with HTTP range requests from our own origin.
- **Why**:
  - No third party sees the visitor, so FR-012 (no tracking, no data to others) holds with or without consent, and there is nothing to list in a privacy notice.
  - No account, key, paid plan or terms to accept, so FR-017 and constitution IX are satisfied: nothing for the owner to own or approve.
  - It cannot disappear or change its terms. Map data of one city changes slowly, so a yearly refresh is enough.
- **Licence**: the Protomaps basemap is distributed as an Open Database Licence *Produced Work*; OpenStreetMap attribution is required (docs.protomaps.com, "Basemap Downloads"). The attribution is shown in the section as plain text with a link, so it stays visible when the map does not load. Only "© OpenStreetMap contributors" is shown: OpenStreetMap requires its credit for any browsable map, and Protomaps' own page asks only for OpenStreetMap attribution, so a Protomaps credit is optional and was left out (decision 2026-12-02).
- **Hotlinking**: Protomaps asks users not to hotlink the downloads and to copy the tileset to their own storage; this decision does exactly that.
- **Size**: not measured. The extraction needs the `pmtiles` command-line tool, which is a binary download from GitHub, and downloading and running a binary needs the developer's approval (CLAUDE.md, safety rules). Zoom levels roughly double the size per level (Protomaps docs), so the extract is limited with `--maxzoom`. **Budget**: the committed file is at most 6 MB; if the first extract is larger, lower the zoom or shrink the area. **Verify**: size, and that the file is served with range support by the host.
- **Alternatives considered**:

| Option | Why not |
|---|---|
| OpenFreeMap (hosted, free) | Real strengths: no key, no cookies, no IP addresses in access logs (its privacy policy, last updated 2026-10-08). But the terms (updated 2026-11-24) say it is "as-is" with no warranties and "may discontinue it at any time without notice". The booking-adjacent contact section must not depend on a service that can vanish. Kept as the fallback if the self-hosted file proves too large. |
| MapTiler, Stadia, Mapbox (keyed providers) | Need an account the owner must own and a key; free tiers carry usage and commercial limits. Violates FR-017 without the owner's involvement. |
| OpenStreetMap's own tile servers | Raster only (cannot be restyled) and limited for production use by their policy. |
| Protomaps' hosted API | Paid beyond a free tier and needs an account. |

## D3. Style: generated from `@protomaps/basemaps`, own colours, own labels

- **Decision**: `@protomaps/basemaps` `5.7.x` generates the MapLibre layers for the Protomaps data. We pass it two custom colour *flavors* (light: white ground; dark: `#222222` ground), built from the site's tokens, and a `lang` of `uk` or `en`.
- **Why**: writing a map style by hand is hundreds of lines; the package already encodes the data schema. The Protomaps basemap v4 builds are compatible with the package at v4 or newer (docs), so v5.7 is fine. It has no runtime dependencies and 443 KB unpacked, mostly not shipped (tree-shaken to what we call).
- **Language**: Protomaps documents localization, including Ukrainian and English. Local names are used where a translation is missing. **Verify** that Dnipro's street names render in both languages.
- **No sprites**: icons (points of interest, road shields) need a sprite sheet. We omit those layers, which also keeps the map quiet, in line with "no decoration". That removes a whole asset type.
- **Alternatives**: a hand-written style (more code to maintain); the hosted style JSON from maps.protomaps.com (fixed colours, so it cannot follow our themes).

## D4. Labels need glyph files, self-hosted, with Cyrillic

- Vector-map text is drawn from pre-built glyph files (`.pbf`) per font and character range. Protomaps publishes them in the `basemaps-assets` repository and its style points at `protomaps.github.io`, which is a third-party host. We copy the few ranges we need into `public/map/fonts/`.
- **Needed ranges** (Unicode): Basic Latin and Latin-1 (0 to 255), Latin Extended (256 to 511), Cyrillic (1024 to 1279, which includes і ї є ґ, as the site's Cyrillic rule requires), and General Punctuation (8192 to 8447). **Fonts**: the Noto Sans fontstacks the style asks for (Regular, Medium, Italic).
- **Verify**: the glyph files are fetched from the `basemaps-assets` repository, which is another download needing approval; the result must be checked for the four Ukrainian letters.

## D5. Loading: after the content, only when needed, never blocking

- **Decision**: the section is rendered on the server with the address, the directions action and a reserved, quiet map panel. A small client component observes the panel; when it is within a screen's height of the viewport and the browser is idle, it imports the map code and starts the map. Nothing of the map is in the main bundle.
- **Why**: constitution VII (third-party and heavy scripts load after the main content; indexable content never depends on client rendering). The address and links are real HTML, so scripts-off and search engines see everything that matters.
- **Data saver**: when the browser reports a data-saver preference, the map does not load by itself; the panel shows a "Show map" button instead.
- **Failure**: if the import, WebGL or the tile file fails, the panel stays in its fallback state (address text above, directions action, an "Open in maps" link inside the panel). No error is shown to the visitor.
- **Next.js**: `next/dynamic` with `ssr: false` works only in Client Components (Next.js docs, "Lazy Loading"); a plain `import()` in an effect is simpler and equally lazy, so that is used. `ContactSection` stays a Server Component.
- **CSP**: the site sets no Content-Security-Policy today. MapLibre starts its worker from a blob; if a CSP is ever added it must allow `worker-src blob:` and same-origin `connect-src`. Noted in the contract.

## D6. Theme: the map follows the site

- The site applies its theme through `data-theme="dark"` or `"light"` on the root element, or the device's `prefers-color-scheme` when neither is set (see `globals.css`). The map watches both (an attribute observer and the media query) and switches its style without a reload (FR-005). Marker, panel and controls take the site's tokens.

## D7. Directions: three documented links, one choice step

Formats, all read from the owners' documentation:

| App | Link | Source |
|---|---|---|
| Google Maps | `https://www.google.com/maps/dir/?api=1&destination=LAT,LNG` | Google "Maps URLs": `origin` is optional and defaults to the device's location; no key needed; `dir_action=navigate` would start turn-by-turn immediately |
| Apple Maps | `https://maps.apple.com/directions?destination=LAT,LNG` | Apple "Adopting unified Maps URLs" (iOS 18.4 and later); without `source` the route starts from the user's location |
| Waze | `https://waze.com/ul?ll=LAT%2CLNG&navigate=yes` | Waze "Deep Links" |

- **Decision on travel mode**: none is forced. A visitor may walk, drive or take a tram; each app lets them pick. `dir_action=navigate` is not used because it launches driving navigation, which is wrong for walkers.
- **Without coordinates**: if only a confirmed address exists, the apps take it as text: Google `destination=<address>`, Apple `destination=<address>`, Waze `q=<address>&navigate=yes`. Coordinates are used when present because they point at the exact door.
- **The choice step** is a native disclosure (`<details>`), so it works without scripts and with the keyboard. Each choice is a plain link, which opens the app through the phone's own link handling, or the app's web page when it is not installed (FR-002, edge case).
- **Verify** (devices needed): Apple's unified `/directions` link on an iOS version older than 18.4 (documented only from 18.4); the Waze `q` link with `navigate=yes`.

## D8. Analytics: three new values on an existing event

- `click_contact` already exists with `contact_method`. Three values are added: `maps_google`, `maps_apple`, `maps_waze` (the plain "Open in maps" link keeps `maps`). No coordinates, no address, no location is sent; the existing consent gate applies (spec 001 FR-014, FR-018). The contract file in spec 001 is amended in the same slice.

## D9. Content: coordinates from the Studio, validated as a pair

- The shop details already have an optional `geo` object (`lat`, `lng`, each range-checked). Today it is empty and its description says it is for search engines only. Two changes: the description also mentions the map, and a rule requires both numbers or neither (a half-filled pair would put the marker at the wrong place). The site also checks the pair at read time and ignores anything incomplete or out of range.
- No coordinates are invented. Until the owner confirms them, FR-010 applies.
- **Finding (2026-12-02, after the Studio was updated)**: the published pair is `48.4661385, 35.0536618`. Resolving the owner's own map link (`maps.app.goo.gl/...`) gives a Google page whose URL carries two different points: the *view centre* `@48.4661385,35.0536618` and the *place pin* `!3d48.466135!4d35.0562421`. The Studio holds the view centre, not the pin. The longitudes differ by 0.0026 degrees, which is about 190 m on the ground at this latitude, so a marker placed from the Studio value would sit on the wrong spot, and every directions link would end 190 m away. The owner should confirm the exact point (the pin value is `48.466135, 35.0562421`) before launch. The code uses whatever the Studio holds and does not correct it.

## D10. Testing

- The e2e tests read the real dataset (fixtures are task T044 of spec 001), and the real dataset has no coordinates. So: pure functions (link builder, coordinate check, style builder) get unit tests; e2e checks the no-coordinates state on the live data and the scripts-off behaviour; the visual and gesture checks use the manual steps in the quickstart with a throwaway preview route and a clearly marked test point that is never committed.

## D11. A directions action in the header (added 2026-12-02)

- **Decision**: the header gets a secondary "Get directions" action on every public page, next to the Book button. On `md` and up it is a text button; below `md` it is a 44 px square icon button with the same accessible name. It opens the same three links as the location section, from one shared component.
- **Why the phone version is an icon**: on phones the header holds only the wordmark, the theme toggle and (from 360 px) the language link; Book and Call live in the bottom bar. At 320 px the free space after the wordmark and the toggle is a little over 100 px, enough for a 44 px button but not for a text label in Ukrainian ("Прокласти маршрут"). The icon is a plain pin glyph, decorative (`aria-hidden`); the button's name is the text.
- **Why a dropdown, built on `<details>`**: it must work without scripts (FR-003) and by keyboard. A native `<details>` does both. A small client enhancement closes it on Escape (returning focus to its trigger), on a tap outside, and after a link is chosen, because a native disclosure stays open until toggled, which would leave it covering content after the app opens in a new tab. The links inside are server-rendered and shared with the location section.
- **Cost**: one tiny client component (a few lines of event handling, about 1 KB). No new dependency.
- **Alternative considered**: scroll to the contact section instead of opening choices. Rejected: the spec wants the immediate action, and a scroll adds a step.
- **Open for the owner or developer**: whether a phone visitor expects a text label; if so, the bottom bar could carry it instead (a third action next to Book and Call), which crowds the bar. The icon is the default.

## Risks

| Risk | Handling |
|---|---|
| The extracted file is large | Budget of 6 MB; lower the maximum zoom or shrink the area; fall back to OpenFreeMap if still too large |
| The host does not serve range requests | Verify in the quickstart; else serve the file from a host that does |
| Apple's unified link fails on older iOS | Verify on a device; the plain `maps.apple.com` page still opens in the browser |
| MapLibre 5.x loses support | Move to 6.x when its size is acceptable; the engine is isolated behind one component |
| WebGL unavailable (old phones, in-app browsers) | The fallback state shows; the directions action is unaffected |
