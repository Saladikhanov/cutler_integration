# Feature Specification: Shop map and directions

**Feature Branch**: `002-shop-map-directions` (no branch created; work continues on `main` until the review gate)

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Add an interactive map of the Dnipro shop to the website, in the site's own style, with an immediate 'Get directions' action where the visitor chooses the navigation app (Google Maps, Apple Maps or Waze). Both locales. Coordinates from the owner's content service. It must not break or slow the page, must respect the consent rules, and must be accessible."

This feature extends spec `001-cutler-website-mvp` (user story "find the shop and contact it", FR-008, FR-014 to FR-020, FR-022). Where this spec and 001 differ on the map, this spec wins for the map only; everything else in 001 stands (see "Changes to spec 001").

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Get directions in two taps (Priority: P1)

A visitor who has decided to come in wants to be on their way. In the location part of the home page, or from the header on any page, they tap one clear "Get directions" action, pick their navigation app (Google Maps, Apple Maps or Waze), and the app opens with the shop as the destination and the visitor's own position as the start.

**Why this priority**: This is the conversion for walk-ins and the whole reason to add a map. It must work for every visitor, including those whose map does not load, so it is the independent core of the feature.

**Independent Test**: On a phone, open the home page in either language, scroll to the location section, tap "Get directions", tap one of the three apps, and confirm the chosen app (or its web version) opens with the shop as the destination and no start point typed by the site. Repeat with scripts disabled.

**Acceptance Scenarios**:

1. **Given** confirmed shop coordinates or a confirmed address, **When** a visitor taps the directions action, **Then** exactly three choices appear (Google Maps, Apple Maps, Waze), each labelled in the visitor's language.
2. **Given** the three choices are shown, **When** the visitor chooses one, **Then** that app opens with directions to the shop, starting from the visitor's current location, and the choice happens in one tap.
3. **Given** the visitor's device does not have the chosen app, **When** they choose it, **Then** they still land on a working web page for that service with the shop as destination.
4. **Given** scripts are disabled or the map failed to load, **When** the visitor uses the directions action, **Then** it still works.
5. **Given** neither coordinates nor an address have been confirmed, **When** the page is displayed, **Then** the directions action (in the header and in the location section) and the map are not shown, and nothing is guessed.
6. **Given** any public page, **When** a visitor looks at the header, **Then** a "Get directions" action is there (as a text button on larger screens, as a compact icon button on phones, with the same accessible name) and opens the same three choices as the one in the location section.
7. **Given** the header's choices are open, **When** the visitor presses Escape, taps outside, or chooses an app, **Then** the choices close, and with scripts disabled they still open and close by themselves.

---

### User Story 2 - See where the shop is, on a map that looks like the site (Priority: P2)

A visitor wants to see the neighbourhood: the street, what is around, how far from where they are. The location section shows an interactive map centred on the shop with a clear marker. The map looks like the rest of the site: white and `#222222` grounds, one neon marker, square shapes, no decorative extras, and it follows the visitor's light or dark theme.

**Why this priority**: It makes the location instantly understandable and fits the brand, but a visitor can already reach the shop through User Story 1 without it.

**Independent Test**: Open the home page in each language and in each theme. Check that the map is centred on the shop, the marker is visible, the map can be zoomed and moved, its colours match the site's theme, and its controls and labels are in the visitor's language.

**Acceptance Scenarios**:

1. **Given** confirmed coordinates, **When** the location section is on screen, **Then** the map shows the shop at its centre with one marker in the site's neon accent with dark mark on it.
2. **Given** the light theme, **When** the map is shown, **Then** it uses a white-based look; **given** the dark theme, **Then** it uses a `#222222`-based look; and in both the marker and the map's controls meet the site's contrast rules.
3. **Given** the visitor changes the theme while on the page, **When** the theme changes, **Then** the map follows it without a reload.
4. **Given** either language, **When** the map is shown, **Then** its controls and the marker's text alternative are in that language, and place names on the map use that language where the map data has it.
5. **Given** a phone, **When** the visitor scrolls the page with one finger over the map, **Then** the page scrolls and the map does not capture the gesture; moving the map needs a deliberate action (such as two fingers).

---

### User Story 3 - The map never gets in the way (Priority: P3)

The map is an extra. It must not slow the home page, move content around, set tracking, or make anything unusable when it fails, when the visitor uses a keyboard, or when they prefer reduced motion.

**Why this priority**: These are guard rails that protect the site's main goals (SEO, speed, privacy, accessibility), and they apply to the other two stories.

**Independent Test**: Block the map's network requests and reload; throttle to a slow phone connection; tab through the section with the keyboard; set reduced motion; inspect cookies and requests before consenting.

**Acceptance Scenarios**:

1. **Given** the map cannot load (blocked, offline, failed), **When** the page is displayed, **Then** the section shows the address and the directions action and nothing looks broken or empty.
2. **Given** a slow connection, **When** the page loads, **Then** the page's main content appears and is usable before the map does, and the space for the map is reserved so no content shifts when it appears.
3. **Given** a visitor has not consented to analytics, **When** the map loads and is used, **Then** no analytics event is sent and no tracking cookie is set because of it.
4. **Given** a keyboard-only visitor, **When** they tab through the section, **Then** they can reach and use the directions action and its three choices, can operate the map's zoom controls, and can move past the map without getting stuck in it.
5. **Given** the visitor prefers reduced motion, **When** they zoom or move the map, **Then** the site adds no animated flying or easing of its own.
6. **Given** a visitor with a screen reader, **When** they reach the section, **Then** it is described as the shop's location, the address is available as text, and the directions action is announced with its three choices.

---

### Edge Cases

- No coordinates confirmed yet: the map is hidden; directions use the confirmed address if there is one (the apps look it up), otherwise they are hidden too. The address and the existing map link stay.
- Coordinates and address disagree: coordinates win for the map and the destination; the owner is asked to confirm both before launch.
- The visitor denies location access to their navigation app: the app handles it; the site never asks for or reads the visitor's location.
- A visitor on Android chooses Apple Maps, or on an iPhone chooses Waze without the app: they land on that service's web page with the destination set; nothing crashes.
- Very small screens (320 px wide): the map and the directions action reflow without horizontal scrolling and keep comfortable touch targets.
- Ad blockers or strict privacy settings block the map: handled as the failed-load case.
- The owner later changes the coordinates or address in the content service: the site shows the new ones after publishing, with no code change.
- Both themes and both languages must be checked; a map that is only correct in one is not done.
- Very narrow phones (320 px): the header action must fit beside the wordmark and the theme toggle without wrapping or pushing the header taller; the language link already hides below 360 px, and the directions icon button takes priority over nothing else in the header.
- The header action and the one in the location section are on the same page: both work, both record the same single event per use, and opening one does not leave the other open.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page's location and contact section MUST offer a "Get directions" action that lets the visitor choose between exactly three navigation apps: Google Maps, Apple Maps and Waze.
- **FR-002**: Choosing an app MUST open that app (or its web version when the app is not installed) with directions to the shop, starting from the visitor's own location. The site MUST NOT read, ask for, store or send the visitor's location.
- **FR-003**: The directions action and its three choices MUST work without scripts and when the map fails to load.
- **FR-004**: When shop coordinates are confirmed, the section MUST show an interactive map centred on the shop, with one marker, that the visitor can zoom and move.
- **FR-005**: The map MUST follow the site's design direction (white and `#222222` grounds, the single neon accent used only as a fill with dark text or mark, square shapes, no decoration), in both the light and the dark theme, and MUST follow the visitor's theme including a change while on the page.
- **FR-006**: The map's controls, its marker's text alternative and its surrounding text MUST exist in both Ukrainian and English as site interface copy. Place names on the map SHOULD use the visitor's language where the map data has it.
- **FR-007**: On touch devices the map MUST NOT capture the visitor's ordinary page scroll; moving or zooming it MUST need a deliberate gesture.
- **FR-008**: The address and the existing map link MUST remain available as text and links in the section whether or not the map loads.
- **FR-009**: The shop's coordinates and address MUST come from the owner-managed content service (the shop details already there), with no hardcoded business content, and changes the owner publishes MUST appear without a code change.
- **FR-010**: If neither confirmed coordinates nor a confirmed address exist, the map and the directions action MUST NOT be shown. Nothing MUST be invented.
- **FR-011**: The map MUST load after the page's main content and MUST NOT delay or block it. Its space MUST be reserved so that it causes no layout shift.
- **FR-012**: The map MUST NOT set tracking cookies and MUST NOT send data to any analytics or advertising service, with or without consent. The map's data provider MUST be free, or approved by the owner, and the owner MUST own any account it needs (see Open Questions).
- **FR-013**: When the visitor has consented to analytics, choosing a navigation app MUST record one `click_contact` event that names only the chosen app (not a place, a location or anything personal). Before consent, no event MUST be sent (spec 001 FR-014, FR-018).
- **FR-014**: The map and the directions action MUST be fully usable by keyboard with visible focus and without a keyboard trap, expose a meaningful accessible name and description, and meet WCAG 2.1 AA contrast in both themes.
- **FR-015**: The site MUST NOT add animation of its own to the map for visitors who prefer reduced motion, and MUST NOT make any state depend on hover alone.
- **FR-016**: The section MUST reflow without horizontal scrolling at 320 px wide, with touch targets of comfortable size.
- **FR-017**: No new paid service, no change to a business-owned account and no deployment MAY be introduced by this feature without the owner's approval.
- **FR-018**: A "Get directions" action MUST also be in the site header on every public page, offering the same three choices as the location section, MUST be hidden under the same condition as FR-010, MUST fit the header on a 320 px wide phone, and its choices MUST close on Escape, on a tap outside and after a choice, while still opening and closing without scripts.
- **FR-019** *(added 2026-12-07)*: The map's shop marker MUST sit on the shop's entrance, so a visitor can see which door to use; the "Get directions" links lead to the same point. The owner sets the point in the shop details.
- **FR-020** *(added 2026-12-07)*: The shop details MUST hold a list of parking places, each with a position, an optional name in both languages and a number of spots, managed by the owner with no code change. The map MUST draw each place inside the map area as a "P" marker that has a text alternative, drawn beneath the entrance marker where they overlap, with a legend line under the map. A place outside the map area, or without a full position, MUST NOT be shown. With no places there is no parking marker and no legend entry. Nothing MUST be invented: no place exists until the owner enters it.

### Key Entities *(include if feature involves data)*

- **Shop location**: the shop's confirmed coordinates and its address, both in the shop details the owner already manages; the address is per language, the coordinates are one value.
- **Parking place**: a position, an optional name (per language) and a number of spots, in the shop details.
- **Navigation app choice**: one of Google Maps, Apple Maps or Waze, each with a visitor-facing name and a way of opening directions to the shop's location.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor on a phone can be in their chosen navigation app with the route to the shop in two taps (the directions action, then the app), from the header on any page or from the location section on the home page.
- **SC-002**: With scripts disabled, and with all map requests blocked, 100% of the directions choices still open a working destination, verified for all three apps in both languages.
- **SC-003**: Adding the map does not move the home page's reading time (spec 001 SC-005 still holds with the map present) and causes zero layout shift in a throttled-phone check.
- **SC-004**: In both themes and both languages, the map, its marker and its controls pass the WCAG 2.1 AA contrast checks and the design review for the site's direction, with no critical accessibility findings.
- **SC-005**: Loading and using the map before consenting produces zero analytics events and zero tracking cookies.
- **SC-006**: A keyboard-only visitor can reach the directions action, choose an app, use the map's zoom controls and move on to the next section without getting stuck, verified in both languages.
- **SC-007**: On a phone, scrolling the whole home page past the map with one finger never moves the map, verified on one iOS and one Android device.
- **SC-008**: Zero shop coordinates, addresses or contact facts appear that the owner has not confirmed (spec 001 SC-007 extended to the map).
- **SC-009**: The section is complete in both languages: 100% of its new visitor-facing text exists in Ukrainian and English.

## Assumptions

- The developer wants an interactive vector map drawn on the page, rather than an image or an embedded third-party map, so that it can match the site's colours and themes. The technology, the map data source and the effect on page weight are decided in the plan, where any new dependency or service must have its need stated (constitution, principle II).
- The shop details already hold a place for coordinates. They were empty when this spec was written and were filled in on 2026-12-02; the value now published looks like the centre of the map view in the owner's map link, not the shop's pin, and is about 190 m off (see Open Questions 2 and the plan's research). The address and a map link are set.
- Directions open the visitor's own navigation app or its web page through links; no maps account, API key or booking of a route is made by the site.
- Directions for a visitor who has not allowed their location are handled by the navigation app itself.
- The map is shown only in the home page's location section. The directions action is also in the header, so it is on every public page; no other page gets a map.
- Spec 001's rules for the consent banner, analytics, languages, design direction and "no invented content" apply unchanged.

## Changes to spec 001

- **FR-008** (address, map link, hours, contacts): extended. The location part now also shows an interactive map and a directions action as defined here; the address and the map link stay.
- **FR-003 and the header** (a persistent Book button): the header gains a second, secondary action, "Get directions". The Book button keeps its place and priority; the header's look rule (docs/design.md) is updated in the implementation.
- **Non-goals**: unchanged. This adds no booking, payment, account, database or CMS of its own.

## Open Questions

1. **Map data source, ownership and cost.** Which free or owner-approved source supplies the map, and who owns any account it needs? Until answered, nothing is chosen and no account is created (FR-012, FR-017).
2. **Confirmed coordinates.** *(Update 2026-12-07: the point is now the entrance, `48.46614203598663, 35.05624438221666`, set in the Studio with the owner's approval; one parking place of 3 spots was added the same day. The owner is still to confirm both on site.)* A pair was published (checked 2026-12-02) but it is not confirmed: it matches the view centre of the owner's own map link, not the shop's pin, which lies about 190 m to the east. The owner must confirm the exact point. Until then it must not be treated as final, and the map is hidden if the pair is removed (FR-010).
3. **Interface copy.** The exact Ukrainian and English wording of the directions action, its three choices, and the map's labels is to be proposed in the plan and approved by the owner (spec 001 FR-010).
