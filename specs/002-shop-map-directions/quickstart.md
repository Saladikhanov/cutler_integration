# Quickstart: validating the shop map and directions

**Date**: 2026-12-02 | **Spec**: [spec.md](spec.md) | **Contracts**: [directions-links.md](contracts/directions-links.md), [map-component.md](contracts/map-component.md)

Run these once the implementation exists. Report real results; a step that was not run is not a pass.

## Prerequisites

- `nvm use`, `npm install`, `npm run dev` (the dev server may pick port 3001 if 3000 is busy).
- Shop details in the Studio hold an address and a coordinates pair. **As of 2026-12-02 the pair is the view centre of the owner's map link, about 190 m west of the shop's pin** (see [research.md](research.md) D9). Scenarios 2 to 7 are only meaningful once the owner has confirmed the exact point.
- The map files exist under `public/map/` (see the plan's first task).
- A phone with iOS and one with Android for scenarios 3 and 6; a desktop with a mouse.

## 1. Pure functions (no browser)

```bash
npm test
```

Expect: the link builder, coordinate check and style builder tests pass (see the contract's acceptance checks 1 to 3).

## 2. No-coordinates state

With the coordinates removed in a local build of the content (or on a dataset without them), open `/` and `/en`.

Expect: no map panel, no directions button, no attribution line; the address and the existing "Open in maps" link remain; nothing guessed (FR-010).

## 3. Directions on phones

On a phone, open the site, scroll to the contact section, tap "Get directions", pick each app in turn.

Expect: Google Maps, Apple Maps and Waze each open (the app, or its web page if not installed) with the shop as the destination and the route starting from the phone's own location; two taps from the section (SC-001).

**Verify** (open points from the research): Apple Maps on an iOS older than 18.4; the Waze link built from an address when only the address exists.

## 3b. Header action

On `/`, `/en` and a barber page, on a 320, 360, 390, 768 and 1280 px wide window: the header shows a "Get directions" action (an icon button below 768 px, a text button from 768 px) beside Book and the theme toggle, with nothing wrapping or growing the header. Open it: the same three choices. Press Escape: it closes and focus returns to the trigger. Open it, tap outside: it closes. Choose an app: it closes. With scripts disabled it still opens and closes. With no coordinates and no address it is absent.

## 4. Scripts off, map blocked

Disable JavaScript, reload; separately, block requests to `/map/*` and reload.

Expect: the panel shows its fallback, the address, the disclosure with three working links and the attribution are all present; nothing looks broken or empty (SC-002, FR-003, FR-008).

## 5. Gestures and keyboard

- On a phone, scroll the whole page past the map with one finger: the map does not move; two fingers move it (SC-007).
- On desktop, scroll over the map without the modifier: the page scrolls; with it, the map zooms.
- Keyboard: Tab to the directions button, open it, follow a link, tab on to the map, move it with arrows, zoom with plus and minus, Tab out (SC-006).

## 6. Themes, languages, reduced motion

- Toggle light and dark with the site's toggle, and with the device setting: the map restyles with no reload (FR-005).
- Check `/` (uk) and `/en`: translated controls, hints, marker name and labels (SC-009).
- Turn on reduced motion in the device settings: no animated moves by the site.
- Check the Cyrillic letters і ї є ґ in street names on the map.

## 7. Weight, shift, privacy

- Throttled phone profile: record layout shift around the map start (SC-003) and the home page's reading time against spec 001 SC-005.
- Network log of a full visit with the banner untouched: only same-origin requests for the map, no cookie, no analytics request (SC-005).
- After accepting analytics, tap a directions link: one `click_contact` event with `contact_method` set to `maps_google`, `maps_apple` or `maps_waze`, and nothing else added.
- Record the compressed size of the map code chunk (budget in the plan), the size of `public/map/cutler-dnipro.pmtiles` and its range support: a request with a `Range` header returns status 206.

## 8. Visual check without the owner's point

Before the owner confirms coordinates, check the look with a throwaway preview route and a clearly marked test point in central Dnipro. It must not be committed and must be removed before the slice is reported.

## Full gate (CLAUDE.md)

`npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build`, then `npm run test:e2e` after the build. Report each result as it ran.
