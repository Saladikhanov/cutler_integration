# Implementation Plan: Shop map and directions

**Branch**: `002-shop-map-directions` (no branch created; work stays on `main` until a review gate) | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-shop-map-directions/spec.md`

## Summary

Add a "Get directions" action to the home page's contact section and to the site header (every page), and an interactive map to the contact section. The action is a native disclosure with three plain links (Google Maps, Apple Maps, Waze) that open the visitor's own navigation app with the shop as the destination. The map is a MapLibre map drawn from a map-data file that lives in this repository and is served from the site's own origin, styled in the site's light and dark themes with one neon marker. It loads only when the section is about to be seen, never blocks or shifts the page, sets no cookies, talks to no other origin, and falls back to the address plus the directions action whenever anything fails. Coordinates and address come from the existing shop details in the Studio.

The work is split into small slices so that the part that serves most visitors (directions, no new dependency) ships first. See [research.md](research.md) for every decision and its source.

## Technical Context

**Language/Version**: TypeScript (strict) on Node.js 26 LTS; Next.js 16.4 (App Router, Cache Components), React 19.3 (unchanged from spec 001).

**Primary Dependencies (new, each with its need)**:
- `maplibre-gl` pinned to `5.24.x`: the only way to a restylable vector map that follows the site's themes (research D1). Chosen over 6.x because it is about 40% lighter.
- `pmtiles` `4.5.x` (about 8 KB gzip): lets the map read one static map-data file with range requests, so no tile server and no third party is needed (D2).
- `@protomaps/basemaps` `5.7.x` (no runtime dependencies): generates the map layers for that data, so we write colours and language, not hundreds of style lines (D3).
All three are BSD-3-Clause. Versions are pinned exactly at install.

**Storage**: Static files in the repository under `public/map/` (one map-data file of at most 6 MB, a few glyph files). No database. Business data (coordinates, address) stays in the Studio.

**Testing**: Vitest for the link builder, the coordinate check and the style builder; Playwright for the no-coordinates and scripts-off states against the real dataset; the quickstart's manual steps for gestures, themes and devices ([quickstart.md](quickstart.md)).

**Target Platform**: Modern phone and desktop browsers, phone first. WebGL is needed for the map only; without it the fallback shows.

**Project Type**: Web application (the existing single Next.js app plus the `studio/` config folder).

**Performance Goals and budgets**:
- The header menu is the only client code added to every page: one small component (about 1 KB) for closing the dropdown; the links themselves are server-rendered.
- Map code in the main bundle: 0 KB. The map code is a separate chunk of at most **320 KB gzip** (v5.24.1 measured at 276 KB, plus pmtiles and the style package), fetched only when the panel is within one viewport of the screen and the browser is idle.
- Map data and glyphs fetched for a first view: at most **450 KB**. (Raised from 400 KB on 2026-12-02: measured at about 132 KB of map data and 201 KB of fonts, then the 512-767 font range, 95 KB for the Regular fontstack, was added so Ukrainian street names keep their apostrophe, which takes a first view to about 428 KB. The fonts are fetched only when labels need them.)
- The committed map-data file: at most **6 MB**.
- Layout shift caused by the map: **0**. Home page reading time: unchanged against spec 001 SC-005.

**Constraints**: no request to another origin and no cookie from the map; no personal data or location in any event; both locales and both themes complete; keyboard and reduced-motion support; fallback on any failure; no new paid service, account or deployment without the owner's approval.

**Scale/Scope**: one shop, one panel on the home page, three links.

## Constitution Check

*Gate: passed before research; re-checked after design (below).*

| Principle | How this plan meets it | Result |
|---|---|---|
| I. Spec-first | Spec 002 exists; this plan and the design artifacts precede code; work proceeds in slices that each stop at a review gate | Pass |
| II. Simplicity | One app, no database, no CMS of our own. Three new dependencies, each with a stated need (above); the map data is a static file, not a service. Recorded in Complexity Tracking | Pass, justified |
| III. Bilingual | All new visitor text is in `next-intl` messages for `uk` and `en` ([ui-plan-map.md](ui-plan-map.md)); proper names (apps, attribution) are not translated; map labels follow the locale | Pass |
| IV. EasyWeek | Untouched | N/A |
| V. No invented content | Coordinates and address come only from the Studio; none are invented; with neither, nothing is shown. The proposed copy goes to the owner for approval | Pass, with an open item: the Studio's current coordinates look about 190 m off (research D9) |
| VI. Privacy | No third-party request, no cookie, no location read; the one event carries only the app name and fires only after consent | Pass |
| VII. SEO, mobile, accessible, fast | Address and links are in the HTML; the map loads after the content, lazily, with reserved space; budgets set above; keyboard, focus, contrast, reduced motion and one-finger scroll covered | Pass |
| VIII. Design system | Tokens only; the marker is the only neon, as a fill with a dark mark; square, borderless; no hover-only state; both themes meet AA (checked by hand until T098 exists). The header action is secondary-styled so the neon Book button stays the header's one primary action | Pass |
| IX. Ownership and secrets | No account, key, secret, paid service or deployment is created. The map data is derived from OpenStreetMap under ODbL, attributed in the page | Pass |

**Post-design re-check**: unchanged. Three items depend on outside input and are tracked, not assumed: the owner's confirmed coordinates, the owner's approval of the copy, and permission to download two tools or datasets during the second slice (below).

## Decisions made here (details and sources in research.md)

1. Engine: MapLibre GL JS 5.x (D1). 2. Data: self-hosted Protomaps extract, no third party (D2); this answers open question 1 of the spec. 3. Style: `@protomaps/basemaps` with our two colour sets and `lang` (D3). 4. Glyphs self-hosted with Cyrillic (D4). 5. Lazy, fail-safe loading (D5). 6. Theme follows the site (D6). 7. Three documented directions links, native disclosure, no forced travel mode (D7). 8. Three new `contact_method` values, no new event (D8). 9. Coordinates from the existing Studio field, with a both-or-neither rule (D9).

## Open questions after planning

1. **Tile source**: answered by design (self-hosted); the owner is informed, since it needs no account or cost. Remaining: the first extract must stay within budget, otherwise the hosted fallback in research D2 is reconsidered with the owner.
2. **Coordinates**: published but probably the view centre of the owner's map link, 190 m west of the pin. The owner must confirm the exact point. Until confirmed, launching with them would send visitors to the wrong spot.
3. **Copy**: proposed in [ui-plan-map.md](ui-plan-map.md); needs the owner's approval of the Ukrainian and English text.

## Project Structure

### Documentation (this feature)

```text
specs/002-shop-map-directions/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions, sources, risks
├── data-model.md        # destination, app choices, assets, map state
├── ui-plan-map.md       # layout, states, proposed copy
├── quickstart.md        # runnable validation steps
├── contracts/
│   ├── directions-links.md
│   └── map-component.md
├── checklists/requirements.md
└── tasks.md             # produced later by /speckit-tasks
```

### Source code (new and changed files)

```text
src/
├── lib/maps/
│   ├── destination.ts       # read geo + address, validate the pair, produce the destination
│   ├── directions.ts        # build the three links (pure)
│   └── style.ts             # the map style from the colour sets and the language (pure)
├── components/
│   ├── DirectionLinks.tsx   # server component: the group of three ContactLinks, shared by both placements
│   ├── DirectionsPicker.tsx # server component: the inline disclosure in the contact section
│   ├── DirectionsMenu.tsx   # client component: the header dropdown (native details plus close on Escape, outside tap, choice)
│   ├── ShopMapPanel.tsx     # server component: the reserved panel, fallback content, attribution
│   └── ShopMap.tsx          # client component: observer, lazy import, theme and language, cleanup
├── components/ContactSection.tsx   # changed: renders the picker and the panel when a destination exists
├── components/Header.tsx           # changed: renders the directions menu before the Book button when a destination exists
└── app/globals.css                 # changed: map control and marker styles on the existing tokens
messages/en.json, messages/uk.json  # changed: Contact.directions.*, Contact.map.*
public/map/
├── cutler-dnipro.pmtiles    # the extracted map data (at most 6 MB)
└── fonts/<fontstack>/<range>.pbf
studio/schemas/shopDetails.ts       # changed: geo description, both-or-neither rule
tests/unit/                         # directions, destination, style
tests/e2e/map-directions.spec.ts    # no-coordinates and scripts-off states
docs/                               # how to refresh the map data; how to update coordinates (new short page)
specs/001-cutler-website-mvp/contracts/analytics-events.md   # changed: three contact_method values
docs/design.md                      # changed: decisions log entry for the map
```

**Structure Decision**: stay inside the single Next.js app. The map is one client component behind a server-rendered panel; everything that can run on the server (links, destination, fallback, attribution) does. No new package root, no server route, no API.

## Slices (each stops at a review gate; tasks come from `/speckit-tasks`)

| Slice | Delivers | New dependency | Gate |
|---|---|---|---|
| **A. Directions** (spec US1) | `destination.ts` and `directions.ts` with tests; `DirectionLinks`, `DirectionsPicker` and the header's `DirectionsMenu`; the contact section and the header show them when a destination exists; messages in both languages; the three analytics values and the contract amendment; the Studio's pair rule | none | Quickstart 1, 2, 3, 4, 7 (events); full gate |
| **B. Map data** | Extract the Dnipro region (needs approval to download the extraction tool), fetch the glyph subset (needs approval to download), commit both under `public/map/`, build `style.ts` with tests; verify size, range support, Cyrillic glyphs | none yet (style package used in tests only if installed here) | Sizes within budget; the owner informed; full gate |
| **C. Map panel** (spec US2, US3) | Install the three pinned dependencies; `ShopMapPanel` and `ShopMap`; theme, language, gestures, controls, marker, attribution, fallback states; the throwaway preview check; audits with `web-design-guidelines` and `vercel-react-best-practices`; `frontend-design` skill for the look | maplibre-gl, pmtiles, @protomaps/basemaps | Quickstart 2 to 8; budgets measured; full gate |
| **D. Hardening and docs** | e2e for no-coordinates and scripts-off; docs for refreshing the data and updating coordinates; decisions-log entry | none | Quickstart in full on real phones |

Slice A is independently shippable and gives most of the value, so it goes first; the map (B and C) can wait for the owner's confirmed coordinates.

## Complexity Tracking

| Addition | Why needed | Simpler alternative rejected because |
|---|---|---|
| Three runtime dependencies (`maplibre-gl`, `pmtiles`, `@protomaps/basemaps`) | A map that matches both site themes and loads no third party | A static image does not move or zoom (the developer chose interactive); an embed or raster tiles cannot be recoloured and would add third-party requests and cookies |
| A committed binary data file of up to 6 MB and a few glyph files | Own-origin map data removes third-party requests, accounts and terms | A hosted tile service adds an account, a key or a dependency that can disappear; the fallback is kept in research D2 if the file proves too large |
| A `<details>` disclosure instead of a custom menu | Works without scripts and by keyboard | A scripted sheet adds code and a failure mode for the one action that must always work |
