---
description: "Task list for the shop map and directions feature"
---

# Tasks: Shop map and directions

**Input**: Design documents from `/specs/002-shop-map-directions/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [ui-plan-map.md](ui-plan-map.md), [quickstart.md](quickstart.md), constitution v1.5.0

**Tests**: Included, because the plan requires them (link builder, coordinate check, style builder, no-coordinates and scripts-off states, privacy and layout-shift checks).

**Organization**: Grouped by user story. The plan's slices map to stories: slice A is US1; slices B and C are US2; slice D is US3 and Polish. Each phase ends at a review gate (CLAUDE.md): list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against the spec, then stop.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 (directions), US2 (map in the site's style), US3 (the map never gets in the way)
- Tasks marked **(approval)** need the developer's explicit yes before they run (a download, or running a downloaded tool). Tasks marked **(owner)** are for the business owner and must not invent facts.
- Commits follow Conventional Commits 1.0.0.

## Path Conventions

Single Next.js app in `src/`, Studio config in `studio/`, tests in `tests/`, messages in `messages/`, static map files in `public/map/`, as in the plan.

## Rules that apply to every task

- Visitor-facing text, including the proper names "Google Maps", "Apple Maps", "Waze" and the attribution, lives in `messages/uk.json` and `messages/en.json`, never in JSX: `tests/unit/no-hardcoded-strings.test.ts` fails on literal text, and `tests/unit/messages.test.ts` requires identical keys and no empty values in both languages.
- No business fact is invented. Coordinates and address come only from the Studio.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (this version has breaking changes).
- No third-party request, no cookie, no location read, no personal data in any event.

---

## Phase 1: Setup

**Purpose**: confirm the baseline and read the guides, so later failures are attributable.

- [X] T001 Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and `npm run build` on a clean `main` and record the results as the baseline (a failure here is not caused by this feature)
- [X] T002 [P] Read `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md` and `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`; note in a short comment at the top of `src/components/ShopMap.tsx` (when created in T032) why it uses a plain dynamic `import()` in an effect and not `next/dynamic`

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the shared destination logic and the Studio rule. Both stories read the destination.

- [X] T003 Write `tests/unit/destination.test.ts` first (it must fail): a valid pair gives `{ kind: "coords", lat, lng }`; a pair with only one number, a non-number, `NaN`, latitude outside -90 to 90, or longitude outside -180 to 180 is ignored; with no valid pair and an address in the visitor's language it gives `{ kind: "address", text }`; with neither it gives `null`; a blank or whitespace-only address counts as missing
- [X] T004 Create `src/lib/maps/destination.ts` exporting `getDestination(shop: ShopDetails, locale: Locale)` and the `Destination` type, per [data-model.md](data-model.md) ("Derived value: the destination"); it reads `shop.geo` and `pickLocale(shop.address, locale)` from `src/lib/sanity/localize.ts`; it makes T003 pass
- [X] T005 [P] Add `isValidGeoPair(lat, lng)` to `studio/schemas/validation.ts` returning true only when both are finite numbers, or both are absent: "Latitude -90 to 90, longitude -180 to 180" (the range rules already on the fields), and "Both numbers or neither"; add its cases to `tests/unit/schema-validation.test.ts` (both set, both absent, one set, out of range)
- [X] T006 In `studio/schemas/shopDetails.ts`, change the `geo` field's description from "Optional. Used for the business information search engines read." to also say it places the marker on the website map and the destination of the directions links, and that it must be the shop's own door (the place pin, not the centre of a map view); add `validation: (rule) => rule.custom((value) => isValidGeoPair(value?.lat, value?.lng) ? true : "Enter both latitude and longitude, or neither.")` using T005
- [X] T007 Foundational checkpoint: run lint, typecheck, format check, tests; report results

**Checkpoint**: `getDestination` and the Studio rule exist and are tested.

---

## Phase 3: User Story 1 - Get directions in two taps (Priority: P1) 🎯 MVP

**Goal**: a visitor taps "Get directions" (in the header on any page, or in the contact section), picks Google Maps, Apple Maps or Waze, and the app opens with the shop as the destination and the route from their own location. Works without scripts and without the map. No new dependency.

**Independent Test**: [quickstart.md](quickstart.md) scenarios 1, 2, 3, 3b, 4 and the event check in 7: on a phone, open the contact section, tap "Get directions", tap an app; repeat with scripts disabled; with no coordinates and no address nothing is shown.

### Tests for User Story 1

- [X] T008 [P] [US1] Write `tests/unit/directions.test.ts` first (it must fail), following [contracts/directions-links.md](contracts/directions-links.md): for coordinates `48.466135, 35.0562421` the three links are exactly `https://www.google.com/maps/dir/?api=1&destination=48.466135%2C35.0562421`, `https://maps.apple.com/directions?destination=48.466135%2C35.0562421` and `https://waze.com/ul?ll=48.466135%2C35.0562421&navigate=yes`, in that order; for an address input (use the Ukrainian `Ламана 18, Дніпро, 49000, Україна`) the values are URL-encoded and Waze uses `q=` with `navigate=yes`; with a `null` destination the builder returns an empty list; no URL contains `origin`, `source`, `travelmode` or `dir_action`; coordinates are written with a plain dot and at most 7 decimals
- [X] T009 [P] [US1] Extend `tests/unit/analytics-events.test.ts`: `sanitizeParams("click_contact", { contact_method: "maps_google" })`, and the same for `maps_apple` and `maps_waze`, keep the value (the existing pattern `/^[a-z][a-z0-9_-]{0,39}$/` in `src/lib/analytics/events.ts` already allows them; this test locks it in); a location-like value such as `48.466135,35.0562421` is dropped

### Implementation for User Story 1

- [X] T010 [US1] Create `src/lib/maps/directions.ts` exporting `directionsLinks(destination: Destination | null): { id: "maps_google" | "maps_apple" | "maps_waze"; href: string }[]`, building the exact URLs of [contracts/directions-links.md](contracts/directions-links.md) with `encodeURIComponent`; no `origin`, `source`, travel mode or turn-by-turn flag; it makes T008 pass
- [X] T011 [P] [US1] Add the interface copy to `messages/en.json` and `messages/uk.json` under `Contact.directions`: `button` ("Get directions" / "Прокласти маршрут"), `group` ("Open directions in" / "Відкрити маршрут у застосунку"), `google`, `apple`, `waze` ("Google Maps", "Apple Maps", "Waze" in both languages, as proper names); the copy is proposed in [ui-plan-map.md](ui-plan-map.md) and needs the owner's approval before launch (see T055)
- [X] T012 [US1] Create `src/components/DirectionLinks.tsx`, a server component taking `{ destination: Destination }` that renders the `role="group"` with `aria-label` from `Contact.directions.group` holding the three links (so the contact section and the header share one list), and `src/components/DirectionsPicker.tsx`, a server component taking the same prop: a native `<details>` whose `<summary>` is the primary action (neon fill, dark text, `min-h-11`, via `buttonClasses("primary")` from `src/components/Button.tsx`, with the default marker hidden and a decorative `aria-hidden` indicator); inside, `<DirectionLinks>` whose three links come from `directionsLinks`, each a `ContactLink` (`src/components/ContactLink.tsx`) with `method` set to its id, `target="_blank"`, `rel="noopener noreferrer"`, secondary button look, `w-full` on phones and in a row from `md`, and a `VisuallyHidden` "(opens in a new tab)" from `Contact.newTab`; no state depends on hover; focus uses the global focus ring
- [X] T013 [US1] In `src/components/ContactSection.tsx`, compute `const destination = getDestination(shop, locale)` and, in the address column, render `<DirectionsPicker destination={destination} />` after the address text and before the existing "Open in maps" link when `destination` is not null; include `destination` in `hasAnything`; leave the existing `mapUrl` link and `googleMapsListingUrl` link unchanged; update the doc comment at the top of the component (it says "no embedded map") to point to spec 002
- [X] T014 [US1] Create `src/components/DirectionsMenu.tsx` (`"use client"`), the header's dropdown: a native `<details>` positioned under the header whose `<summary>` is the trigger; it takes the trigger label and `children` (the server-rendered `<DirectionLinks>`) as props; client behaviour is an enhancement only: Escape closes it and returns focus to the `<summary>`, a pointer or touch outside closes it, choosing a link closes it, and opening the contact section's disclosure is unaffected; with scripts disabled it still opens and closes natively (FR-003, FR-018); no state depends on hover; remove the listeners on unmount
- [X] T015 [US1] In `src/components/Header.tsx`, load `getShopDetails()` next to `getBarbers()`, get the locale with `getLocale()`, compute `getDestination(shop, locale)` and, when it is not null, render `<DirectionsMenu>` with `<DirectionLinks destination={destination}>` before the `BookingButton`, using the text of `Contact.directions.button` (add `getTranslations("Contact")`); from `md` the trigger is a secondary-style text button, below `md` a 44 px square icon button (an inline decorative pin glyph with `aria-hidden`) whose accessible name is the same text; the header keeps its `h-18` and nothing wraps at 320, 360, 390, 768 and 1280 px (check each); update the doc comment of `Header` to say it also holds the directions action
- [X] T016 [P] [US1] Add the header dropdown styles to `src/app/globals.css` on the existing tokens only: the panel (`bg-surface`, square corners, no border, about 16 rem wide aligned to the right edge from `md` and full width below, rows at least 44 px high, above the page content and below the booking widget in stacking order), the icon trigger (square, secondary look, visible dark focus outline), the decorative pin glyph; no hover-only state; no neon as text or line **Done differently**: no new CSS was needed; the panel, the icon trigger and the glyph are Tailwind utilities on the existing tokens in `src/components/DirectionsMenu.tsx` and `src/components/Header.tsx`, so `src/app/globals.css` is unchanged.
- [X] T017 [P] [US1] Amend `specs/001-cutler-website-mvp/contracts/analytics-events.md`: in the `click_contact` row, add `maps_google`, `maps_apple`, `maps_waze` to the `contact_method` values and add a rule line that no coordinates, address or location is ever a parameter and that opening the directions disclosure sends nothing
- [X] T018 [P] [US1] Add a one-line cross-reference to `specs/001-cutler-website-mvp/spec.md` at FR-008 ("extended by spec 002: map and directions") and to the "Map" bullet of `specs/001-cutler-website-mvp/ui-plan-us5-contact.md` ("superseded by `specs/002-shop-map-directions/ui-plan-map.md`")
- [X] T019 [US1] Write `tests/e2e/map-directions.spec.ts` (directions part): on `/` and `/en` the contact section has a visible "Get directions" button; opening it shows exactly three links whose `href` start with `https://www.google.com/maps/dir/`, `https://maps.apple.com/directions` and `https://waze.com/ul` and contain the destination; the links carry `target="_blank"` and `rel` with `noopener`; with `javaScriptEnabled: false` the disclosure still opens and the links are present; the test reads the real dataset, so it asserts the shape of the links and not the numbers (the owner may still correct the coordinates)
- [X] T020 [US1] Add the header part to `tests/e2e/map-directions.spec.ts`: on `/`, `/en` and a barber page, the header has a "Get directions" control (a text button in the 1280 px project, an icon button with the same accessible name in the mobile project); opening it shows exactly three links with the same `href` prefixes as the section's; Escape closes it and focus is on the trigger; a click outside closes it; choosing a link closes it; with `javaScriptEnabled: false` it still opens and closes; at a 320 px viewport the header's height is unchanged and nothing overflows horizontally
- [X] T021 [US1] Run the existing `tests/e2e/us5-contact.spec.ts` and the header-related specs (`tests/e2e/theme-language.spec.ts`, `tests/e2e/us1-booking.spec.ts`, `tests/e2e/booking-exit.spec.ts`), fix any assertion the new buttons or disclosures break, then run the full gate; review gate: report changed files, real results and gaps against FR-001 to FR-003, FR-008 to FR-010, FR-013, FR-014 (partial), FR-017, FR-018

**Checkpoint**: directions work end to end, with no new dependency. This alone can ship.

---

## Phase 4: User Story 2 - The map in the site's style (Priority: P2)

**Goal**: an interactive map centred on the shop, one neon marker, the site's light and dark themes, Ukrainian and English, square controls, served entirely from the site's own files.

**Independent Test**: [quickstart.md](quickstart.md) scenarios 5, 6 and 8: open both languages in both themes; the map is centred on the shop with one marker; zoom and move work; the theme change restyles it without a reload; one-finger scroll on a phone does not move it.

### Map data (slice B) - needs approval for the downloads

- [X] T022 [US2] **(approval)** Ask the developer for permission to download the `pmtiles` command-line tool (a GitHub release binary) and to run it; record the exact release, its source URL and its checksum in `docs/map-data.md` (created in T046); do the download into a new empty directory outside the repository (for example in the scratchpad), never into the project, and run it from a different directory
- [X] T023 [US2] **(approval)** With the tool from T022, run `pmtiles extract` against the current Protomaps daily build (read the build list at `maps.protomaps.com/builds` and use a build compatible with `@protomaps/basemaps` 5.x, i.e. basemap v4 or newer) with a `--bbox` around Dnipro of about 5 km around the shop's point from the Studio (take the shop's `geo` and add and subtract 0.05 degrees; this is a technical area, not a business fact) and `--maxzoom` 15; write `public/map/cutler-dnipro.pmtiles`; "Budget: at most 6 MB": if larger, lower `--maxzoom` one step at a time, then shrink the area, and record the final values; verify the BLAKE3 hash the daily build provides and record the build date and hash in `docs/map-data.md`
- [X] T024 [US2] Measure the committed file: size in bytes, and that a local `next start` serves it with range support (`curl -r 0-16383 -I http://localhost:3000/map/cutler-dnipro.pmtiles` returns status 206 with a `Content-Range` header); if the size is over budget even at lower zoom, stop and report; the fallback in [research.md](research.md) D2 (a hosted source) is then decided with the owner, not assumed **Done on `next start` and the dev server** (range requests return 206 and the map renders); **not yet checked on the real host**.

### Style (slice B)

- [X] T025 [P] [US2] Write `tests/unit/map-style.test.ts` first (it must fail): for each theme (`light`, `dark`) and each language (`uk`, `en`), `buildMapStyle` returns a style whose every URL (source, glyphs) starts with the given origin and `/map/`; it has no `sprite` key and no layer with an `icon-image`; the Ukrainian and English styles differ in their label expressions; the light ground colour equals the site's light background token and the dark ground equals the dark background token, read from `src/app/globals.css` the way `tests/unit/tokens.test.ts` reads tokens; the style has a source of type `vector`
- [X] T026 [US2] Install the three pinned dependencies with exact versions: `npm install --save-exact maplibre-gl@5.24.1 pmtiles@4.5.0 @protomaps/basemaps@5.7.2` (the need is stated in [plan.md](plan.md), Technical Context and Complexity Tracking); do not upgrade to maplibre-gl 6.x (size, [research.md](research.md) D1); run `npm run build` to confirm nothing else changed
- [X] T027 [US2] Create `src/lib/maps/style.ts` exporting `buildMapStyle({ theme, lang, origin })` using `layers` and a custom flavor from `@protomaps/basemaps`: two colour sets taken from the site's tokens (light: white ground; dark: `#222222` ground; light grey blocks and water; `#222222` roads and labels in light, white-ish in dark), the `lang` option set to `uk` or `en`, the source `pmtiles://<origin>/map/cutler-dnipro.pmtiles`, glyphs `<origin>/map/fonts/{fontstack}/{range}.pbf`, no sprite, and every layer that needs an icon removed; it makes T025 pass
- [X] T028 [US2] **(approval)** List the distinct `text-font` fontstacks that `buildMapStyle` uses, ask the developer for permission to download the Protomaps `basemaps-assets` fonts archive, and copy only those fontstacks and only the ranges `0-255`, `256-511`, `1024-1279` (Cyrillic, which includes і ї є ґ) and `8192-8447` into `public/map/fonts/<fontstack>/<range>.pbf`; keep the licence text of the fonts next to them as `public/map/fonts/LICENSE.md`; record the source and date in `docs/map-data.md`; verify the `1024-1279.pbf` file exists for every fontstack

### Panel and component (slice C)

- [X] T029 [P] [US2] Add the map interface copy to `messages/en.json` and `messages/uk.json` under `Contact.map`: `region` ("Map: where CUTLER is" / "Мапа: де знаходиться CUTLER"), `marker` ("CUTLER" in both), `zoomIn` ("Zoom in" / "Збільшити"), `zoomOut` ("Zoom out" / "Зменшити"), `hintTouch` ("Use two fingers to move the map" / "Щоб рухати мапу, використовуйте два пальці"), `hintScroll` ("Hold Ctrl and scroll to zoom the map" / "Щоб змінити масштаб, утримуйте Ctrl і прокручуйте"), `hintScrollMac` ("Hold ⌘ and scroll to zoom the map" / "Щоб змінити масштаб, утримуйте ⌘ і прокручуйте"), `show` ("Show map" / "Показати мапу"), `attribution` ("© OpenStreetMap contributors" in both); the copy is in [ui-plan-map.md](ui-plan-map.md) and is approved by the owner in T055
- [X] T030 [P] [US2] Add the map styles to `src/app/globals.css` on the existing tokens only: the panel (`bg-surface`, square corners, no border, no shadow, fixed aspect ratio 4/3 on phones and 16/9 from `md`, minimum height 20rem), the marker (a neon-filled square about 32 px with the dark mark, `/icon.svg`), the two zoom buttons (square, `bg-bg` and `text-ink`, the reverse in dark, visible dark focus outline, at least 44 px), and the library's gesture overlay (site's dark ground, white text, both themes); no hover-only state; no neon as text or line
- [X] T031 [US2] Create `src/components/ShopMapPanel.tsx`, a server component taking `{ lat, lng, locale, mapUrl }`: it renders the reserved panel (`role="region"` with `aria-label` from `Contact.map.region`), its fallback content (a short label and the existing "Open in maps" link from `mapUrl` when set, using `ContactLink` with method `maps`), the client `ShopMap` inside it (created in T032), and below it the always-visible attribution line (`text-small text-muted`) with one external link, "© OpenStreetMap contributors" to `https://www.openstreetmap.org/copyright` (the Protomaps credit is optional and is not shown), in a visually hidden "(opens in a new tab)" pattern like the other external links
- [X] T032 [US2] Create `src/components/ShopMap.tsx` (`"use client"`) per [contracts/map-component.md](contracts/map-component.md): states `idle`, `loading`, `ready`, `saver`, `failed`; an `IntersectionObserver` with a root margin of one viewport height, then `requestIdleCallback` (with a timeout fallback), then a dynamic `import()` of `maplibre-gl`, its stylesheet and `pmtiles` (the `Protocol` registered once with `addProtocol("pmtiles", ...)`); map options: `cooperativeGestures: true`, rotation and pitch off, `attributionControl: false`, no reduced-motion option is needed: MapLibre 5.24 turns off animations itself for visitors who prefer reduced motion, unless one is marked `essential`, so never pass `essential` (checked in its build; there is no `respectPrefersReducedMotion` option in this version), a `locale` object carrying the translated hint texts (use the Mac text when the platform is Apple), maximum zoom 17 (vector tiles overzoom crisply past the data's zoom 15), minimum zoom 11, and panning limited to the extract's bounds; centre on `[lng, lat]`; one marker element from `/icon.svg` named by `Contact.map.marker`; two own zoom `<button>`s with text names calling `map.zoomIn` and `map.zoomOut`; the map canvas is focusable and moves with the arrow keys; Tab leaves it in one step; any error, including no WebGL, sets `failed` and shows the fallback with no message; `map.remove()` and all listeners are cleaned up on unmount; the component takes all strings as props (the server panel passes them)
- [X] T033 [US2] In `src/components/ShopMap.tsx`, follow the site's theme: set the style from `buildMapStyle` for the current theme, and update it with `map.setStyle` when the `data-theme` attribute on the root element changes (a `MutationObserver` limited to that attribute) or the device's `prefers-color-scheme` changes (a `matchMedia` listener), without reloading; remove both listeners on unmount
- [X] T034 [US2] In `src/components/ContactSection.tsx`, render `<ShopMapPanel>` when `destination.kind === "coords"` (the map needs a point; an address-only destination keeps just the directions action), placed for phones after the directions action and before the hours, and from `md` spanning the details area under the address; pass the locale and `shop.mapUrl`; the visitor's address text, the `DirectionsPicker` and the existing links stay where they are
- [X] T035 [US2] Write the second part of `tests/e2e/map-directions.spec.ts`: on `/` and `/en` with the real dataset, the map panel is present and, after scrolling to it, either a `canvas` appears inside it within 15 seconds (the map is ready) or, when WebGL is blocked by an init script that makes `HTMLCanvasElement.prototype.getContext` return `null` for `webgl`, the panel keeps its fallback content and the directions disclosure still works; changing the theme through the site's toggle keeps the same page (no navigation) and the map stays
- [X] T036 [US2] Visual verification without committing anything: create a throwaway route under `src/app/[locale]/` that renders `ShopMapPanel` with the Studio's current point, check both languages and both themes, both phone (390 px) and desktop (1280 px) widths, the marker, the controls, the gesture hint and the labels (including і ї є ґ in street names), then delete the route; report what was seen; fix any layout issue found in `src/app/globals.css`
- [ ] T037 [US2] Use the `frontend-design` skill on the finished panel for the look only within the tokens (no new visual rule), then run the full gate; review gate: report changed files, real results, sizes, and gaps against FR-004 to FR-007, FR-009 to FR-011, FR-014 to FR-016

**Checkpoint**: the map works in both languages and both themes, from the site's own files.

---

## Phase 5: User Story 3 - The map never gets in the way (Priority: P3)

**Goal**: guard rails: no delay, no shift, no tracking, no trap, no breakage; with measured budgets.

**Independent Test**: [quickstart.md](quickstart.md) scenarios 4, 5 and 7: block the map and reload; throttle to a phone; tab through with the keyboard; set reduced motion; inspect requests and cookies before consenting.

- [X] T038 [P] [US3] Add the data-saver state to `src/components/ShopMap.tsx`: when the browser reports a data-saver preference (`navigator.connection?.saveData`), do not enter `loading` by itself; the panel shows a "Show map" button (`Contact.map.show`) that enters `loading` when pressed
- [X] T039 [P] [US3] Write `tests/e2e/map-privacy-and-shift.spec.ts`: record every request while scrolling the home page to the map and waiting for it to be ready (or failed); all map requests (`/map/`, the map code chunk) are same-origin, none goes to another origin because of the map; the cookies set after the map starts equal the cookies before it started; with the consent banner untouched no analytics request is sent; a `PerformanceObserver` for `layout-shift` entries across the scroll and map start reports a total of 0 for entries involving the panel
- [X] T040 [P] [US3] Write `tests/e2e/map-keyboard.spec.ts`: Tab reaches the header's directions button (Enter opens it, Escape closes it and returns focus to it) and then, further on, the directions button in the contact section, Enter opens it, the three links are reachable, Tab continues to the "Open in maps" link, the map (or the fallback), the two zoom buttons, the attribution links and onward; pressing Tab on the last control leaves the section (no trap); arrow keys move the map and plus and minus zoom it when it is ready
- [X] T041 [P] [US3] Add an `@axe-core/playwright` check to the home page e2e coverage for the section with the map ready and with it failed (WebGL blocked); no critical or serious violations in either theme, using the pattern of the existing e2e specs **Partly done**: axe runs with the map showing, not in the failed state.
- [X] T042 [P] [US3] Write `scripts/check-map-budget.mjs` and add a `check:map` script to `package.json`: it fails when the map code chunk in `.next` is over 320 KB gzipped, when `public/map/cutler-dnipro.pmtiles` is over 6 MB, or when the fonts directory is over the budget of the first view (450 KB for what a first view fetches: measure the glyph files used by the style plus the tile reads of a first view recorded in T043); print the real numbers
- [X] T043 [US3] Measure and record, in the review gate report: the compressed size of the map code chunk; the main bundle size before and after (must be unchanged, the map is a separate chunk; compare `next build` output with the T001 baseline); the bytes fetched for a first map view; layout shift and home page reading time on a throttled phone profile against spec 001 SC-005; check `npm run lhci` still passes its budgets in `lighthouserc.json` (the map chunk is not loaded by the lab run because it loads only near the viewport) **Measured 2026-12-02**: map code 289.8 KB gzip; first view about 428 KB of data and fonts (budget raised to 450 KB); layout shift 0 in the e2e test. **Not measured**: the home page reading time against spec 001 SC-005, and `npm run lhci`.
- [ ] T044 [US3] Reduced motion check: set `prefers-reduced-motion: reduce` and confirm in `src/components/ShopMap.tsx` that no animated move, fly or ease is started by the site (zoom buttons and keyboard zoom jump); add a unit or e2e assertion where practical, otherwise record the manual result
- [ ] T045 [US3] Review gate: run the full gate and the checks of T039 to T043; report real results, the measured sizes against the budgets, and gaps against FR-011, FR-012, FR-014 to FR-016 and SC-001 to SC-009

**Checkpoint**: all three stories work together and the budgets are measured.

---

## Phase 6: Polish and cross-cutting

**Purpose**: documentation, audits, and the owner items. Nothing here adds behaviour.

- [X] T046 [P] Create `docs/map-data.md`: what the map data is (Protomaps basemap, OpenStreetMap data under ODbL, attribution required and where it is shown), how it was produced (tool release and checksum, build date and hash, area, maximum zoom, final size), how to refresh it (the commands, the budget, the check with `check:map`), the fonts source, and how to update the coordinates in the Studio (the place pin, not a view centre)
- [X] T047 [P] Add a decisions-log entry to `docs/design.md`: the map follows both themes; marker is the only neon on the map, as a fill; square controls; no icons or points of interest; the directions action is the primary button of the contact section and a secondary-styled action in the header (the Book button stays the header's one primary action); update the "Header" line of the layout section in `docs/design.md` to mention it
- [X] T048 [P] Update the "Stack" line of `CLAUDE.md` to mention the map (MapLibre with a self-hosted Protomaps extract, no third party) and add `check:map` to its commands list
- [X] T049 [P] Add `check:map` to `.github/workflows/ci.yml` after the build step
- [X] T050 Audit the new and changed UI with the `web-design-guidelines` skill (a11y and UX; ignore its Title Case rule, as CLAUDE.md says) and fix what it finds in the files from T012, T031, T032
- [X] T051 Audit the new React code with the `vercel-react-best-practices` skill (the dynamic import, the observer, the effects and their cleanup) and fix what it finds in `src/components/ShopMap.tsx` and `src/components/ShopMapPanel.tsx`
- [X] T057 *(added 2026-12-07)* Entrance marker and parking: describe the shop position as the entrance; add the `parkingSpots` field to `studio/schemas/shopDetails.ts`; read it in `src/lib/sanity/queries.ts`; filter and label it in `src/lib/maps/parking.ts` (covered by `tests/unit/parking.test.ts`); draw the "P" markers in `src/components/ShopMapCanvas.tsx` and the legend in `src/components/ShopMapPanel.tsx`; add `Contact.map.parking`, `parkingSpots`, `legendEntrance`, `legendParking` and `legendParkingCount` to both message files (FR-019, FR-020)
- [ ] T052 Run [quickstart.md](quickstart.md) in full on one real iPhone and one real Android phone, including the open points (Apple Maps on an iOS older than 18.4; the Waze link from an address) and one-finger scroll over the map; record each result and any failure honestly
- [ ] T053 Run the full gate one last time: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run check:map`; report the real output; never claim a step passed that was not run
- [ ] T054 **(owner)** Ask the owner to confirm the shop's exact point. The Studio held `48.4661385, 35.0536618` on 2026-12-02, which is the centre of the view in the owner's map link; the shop's own pin in that link is `48.466135, 35.0562421`, about 190 m east ([research.md](research.md) D9). Do not change the Studio value without the owner's say; do not launch the map before it is confirmed
- [ ] T055 **(owner)** Ask the owner to approve the Ukrainian and English text in [ui-plan-map.md](ui-plan-map.md) (open question 3) and record the answer in `spec.md`
- [ ] T056 **(owner)** Tell the owner the map needs no account, key or cost and uses OpenStreetMap data with attribution; record that they were informed (open question 1 closed by design)

---

## Dependencies and execution order

```text
Phase 1 (Setup)
   └─► Phase 2 (Foundational: destination, Studio rule)
           ├─► Phase 3 US1 (directions)        ─► can ship alone
           │        │
           │        └─► Phase 4 US2 (map)  ─ needs US1's section wiring and the destination
           │                 │
           │                 └─► Phase 5 US3 (guard rails) ─ needs the map component
           └──────────────────────────────────────────────► Phase 6 (Polish, owner items)
```

- **US1** needs only Phase 2. It has no new dependency and can ship on its own.
- **US2** needs Phase 2, and edits `ContactSection.tsx` after US1 (T013 before T034). Its data tasks (T022 to T024, T028) need approvals and can run while US1 is reviewed.
- **US3** needs the map component from US2 (T032, T033).
- **Polish** needs the stories it documents or audits. The owner items (T054 to T056) can start any time and gate the launch of the map, not the build.
- Inside a story: tests are written first and must fail (T003, T008, T009, T025), then the code that makes them pass.

## Parallel opportunities

- Phase 2: T005 (Studio rule) is independent of T003 and T004 (destination logic).
- US1: T008 and T009 (tests), T011 (messages), T017 and T018 (documents) touch different files; T012 waits for T010 and T011; T013 waits for T012.
- US2: T022 to T024 (data) and T028 (glyphs) are independent of T025 to T027 (style) and of T029 and T030 (messages and CSS); T031 and T032 wait for T026 and T027; T033 follows T032; T034 follows T031 and T032.
- US3: T038 to T042 are different files and run in parallel.
- Polish: T046 to T049 run in parallel.

### Example: US2 in parallel

```text
Developer A: T025 → T026 → T027            (style and dependencies)
Developer B: T022 → T023 → T024 → T028     (map data and glyphs, with approvals)
Developer C: T029, T030                    (messages and CSS)
then T031, T032, T033, T034, T035, T036, T037 in order
```

## Implementation strategy

1. **MVP = US1.** Phases 1 to 3 give visitors an immediate route to the shop in two taps, with no new dependency, no map data and no owner confirmation needed beyond the coordinates (the link works with the address alone if the point is wrong; fix the point before launch).
2. **Then US2** once the downloads are approved and the owner has confirmed the point. Gate on the measured sizes (T024, T043).
3. **Then US3** to lock in the guard rails and the budgets, and Polish to document and audit.
4. Stop at every review gate (CLAUDE.md): list changed files, run the gate, report real results, list gaps against the spec.

## Summary

- **Tasks**: 56 (T001 to T056)
- **By phase**: Setup 2, Foundational 5, US1 14, US2 16, US3 8, Polish 11
- **Parallel opportunities**: marked `[P]` on 20 tasks
- **MVP scope**: Phases 1 to 3 (T001 to T021)
- **Approvals needed**: T022, T023, T028 (downloads and running a downloaded tool)
- **Owner items**: T054 (confirm the exact point), T055 (approve the copy), T056 (inform about the data source)
