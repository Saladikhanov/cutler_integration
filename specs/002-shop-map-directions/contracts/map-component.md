# Contract: The map panel

**Date**: 2026-12-02 | **Spec**: [../spec.md](../spec.md) (FR-004 to FR-016) | **Research**: [../research.md](../research.md) D1 to D6

## What the server renders (always, before any script)

Inside the contact section, when a destination exists:

- The address text (existing).
- The "Get directions" disclosure with three links ([directions-links.md](directions-links.md)).
- A **map panel**: a square-cornered box with a fixed aspect ratio, so its space is reserved. Its fallback content is a short label and the existing "Open in maps" link (the owner's `mapUrl`, when set).
- A visible attribution line under the panel: "© OpenStreetMap contributors", a link to OpenStreetMap's copyright page (the credit its licence requires; the Protomaps credit is optional and is not shown). It is text in the page, not part of the map, so it stays when the map does not load.

## Props of the client component

| Prop | Meaning |
|---|---|
| `lat`, `lng` | the validated coordinates (only rendered when valid) |
| `locale` | `uk` or `en` |
| `labels` | the translated strings: panel name, marker name, zoom in, zoom out, the two gesture hints, "Show map" |

The component reads no content on its own and calls no network API except the map files below.

## Behaviour

| State | What the visitor sees | How it is entered |
|---|---|---|
| `idle` | the fallback panel | on first render |
| `loading` | the fallback panel (no spinner; nothing moves) | the panel is within one viewport height of the screen and the browser is idle |
| `ready` | the map, centred on the shop, one marker, two zoom buttons | the map code, tile file and glyphs have loaded |
| `saver` | the fallback panel with a "Show map" button | the browser reports a data-saver preference; pressing the button enters `loading` |
| `failed` | the fallback panel | any failure: code, WebGL, tile file |

- **Map options**: cooperative gestures on (one finger scrolls the page on touch; two fingers move the map; a modifier plus scroll zooms with a mouse); rotation and tilt off; no compass; zoom 11 to 17 (the data stops at zoom 15, and vector tiles overzoom crisply) and panning limited to the extract's bounds; attribution control off (the attribution line above replaces it).
- **Gesture hints** use the translated strings; they are shown by the map's own overlay.
- **Controls**: two square zoom buttons in the site's style, each with a text label in the visitor's language and visible focus (dark outline).
- **Keyboard**: the map can be focused and moved with the arrow keys and zoomed with plus and minus; Tab leaves it in one step (no trap); Escape is not needed.
- **Marker**: a neon-filled square with the dark C (the same file as the favicon). It is decorative for pointer use and named for assistive technology with the shop name.
- **Theme**: the map's colours come from the site's two colour sets and switch when the theme changes (an attribute change on the root element, or the device setting), with no reload.
- **Language**: label language follows the page locale (`uk` or `en`).
- **Reduced motion**: MapLibre 5.24 itself skips animated moves, flies and inertia for visitors who prefer reduced motion, unless an animation is marked `essential`; the site never marks one, so zoom steps jump.
- **Cleanup**: leaving the page removes the map and its listeners.

## Files the browser fetches (all same-origin)

| Request | When |
|---|---|
| the map code chunk | entering `loading` |
| `/map/cutler-dnipro.pmtiles` (range requests) | after the map starts |
| `/map/fonts/<fontstack>/<range>.pbf` | when labels are first drawn |

No request leaves the site's origin. No cookie is set. If a Content-Security-Policy is added later it must allow `worker-src blob:` and same-origin `connect-src` and `img-src data:`.

## Acceptance checks

1. With coordinates, the panel appears with its space reserved and the page shows no layout shift when the map starts (measured).
2. With the map's network requests blocked, the panel, address, directions disclosure and attribution are all present and usable.
3. A one-finger scroll over the map on a phone scrolls the page; two fingers move the map.
4. Toggling the theme restyles the map without a reload.
5. Both locales show translated controls, hints, marker name and labels where the data has them.
6. Network log of a full visit shows no request to another origin because of the map, and no cookie.
