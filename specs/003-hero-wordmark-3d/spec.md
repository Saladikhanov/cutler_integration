# Feature Specification: 3D on the home page: hero wordmark, hero photo transition, footer logo and contact icons

**Feature Branch**: `003-hero-wordmark-3d` (no branch created; work continues on the current branch until the review gate)

**Created**: 2026-12-02

**Status**: Hero wordmark (user stories 1 to 3) implemented; story 4 (hero photo transition) built, then removed on 2026-12-15; stories 5 and 6 are draft

**Input**: User description: "On the home page, the giant CUTLER hero wordmark gets an optional 3D variant with real depth (extruded, lit letters built from the traced logo), shown only on powerful devices on a fast connection (about 4G or better, no Save-Data, enough processor cores and memory, WebGL available, no reduced motion). Everyone else keeps the current flat wordmark, which is also the server-rendered first paint and the fallback if the 3D code fails to load. The 3D code loads separately after the browser is idle, so the main bundle and the first paint are unaffected. It keeps the white-on-photo look on phones, the theme colors, the photo overlap on wide screens, the rise and drift animations and the header logo handoff, and stays accessible. Reverses the design rule 'Depth without 3D' for the hero only."

This feature extends spec `001-cutler-website-mvp` (the home hero) and `docs/design.md`. Where this spec and the design doc differ on the hero wordmark, this spec wins for the home hero only; every other page and logo keeps the flat logo (see "Changes to earlier decisions").

## Clarifications

### Session 2026-12-02

- Q: Should browsers that do not report connection speed (Safari, iPhone) get the 3D wordmark? → A: Yes. A missing speed report is not a reason to stay flat; the owner wants 3D on iOS. Where a browser does report a slow connection (2G or 3G) or Save-Data, the flat wordmark stays.

### Session 2026-12-02 (scope extended; one pull request)

- Q: Which other places get 3D? → A: the home hero's photo transition, the footer logo and the contact icons (phone and social networks). Barber-portrait depth, a 3D map marker and the share image are out of this pull request.
- Q: Do the other places roll like the hero wordmark? → A: No. Only the main hero wordmark rolls, with the glint. Every other 3D element only tilts: on devices with a pointer, toward the pointer while it is over the element; on touch-only devices, by itself on a timer. At rest they are flat and match their flat versions.
- Q: Same gate and fallback? → A: Yes, for all of them: the same capability checks, the same single shared 3D download after idle, the same silent return to the flat version.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A flat wordmark that is always right, for everyone (Priority: P1)

Every visitor, on any device, sees the giant CUTLER wordmark in the hero exactly as today, immediately, in the server-delivered page. Nothing about this feature may delay it, shift it or replace it with something worse. This is the baseline that the 3D variant is added on top of.

**Why this priority**: The wordmark is the brand and the first thing seen; the site's speed, SEO and accessibility goals depend on it. The 3D variant is an enhancement, so the flat wordmark is the independent core that must keep working in every situation.

**Independent Test**: Load the home page in each language and theme on a phone, with scripts disabled, with the 3D code blocked, with Save-Data on, on a throttled slow connection, and with reduced motion. In every case the flat wordmark is shown, in the right color, with the same rise and drift as today (none under reduced motion), and nothing moves or flashes when the page finishes loading.

**Acceptance Scenarios**:

1. **Given** any visitor, **When** the home page first paints, **Then** the flat wordmark is in the delivered HTML and visible, with no layout shift caused by this feature.
2. **Given** scripts are disabled, **When** the page is shown, **Then** the flat wordmark is shown and nothing is missing or broken.
3. **Given** the 3D code fails to download or the browser cannot create the 3D view, **When** the page loads, **Then** the flat wordmark stays, with no error visible to the visitor.
4. **Given** a visitor who asked to save data, is on a slow or unknown connection, has a low-power device, or prefers reduced motion, **When** the page loads, **Then** the 3D code is never downloaded and the flat wordmark stays.
5. **Given** the header logo handoff, **When** the hero wordmark (flat or 3D) scrolls under the header, **Then** the header's small logo behaves exactly as before.

---

### User Story 2 - Capable visitors see the wordmark with real depth (Priority: P2)

A visitor on a powerful device and a fast connection sees the same CUTLER wordmark come alive with depth: solid, thick letters, lit from one side, that react subtly to the pointer, to device tilt or to scroll, so the sign feels like a physical object up close. The look is still the site's: the same letterforms, the same colors, the same place in the hero.

**Why this priority**: This is the new value the owner's friend asked for, but the site works fully without it (User Story 1).

**Independent Test**: On a recent laptop or phone on fast Wi-Fi or 4G, load the home page in each language and theme. Within a few seconds after the flat wordmark has shown, it is replaced by the 3D wordmark with no visible jump in size or position. Move the pointer or scroll and confirm the letters show depth and a gentle response, then scroll away and back.

**Acceptance Scenarios**:

1. **Given** a device and connection that qualify, **When** the page has loaded and the browser is idle, **Then** the flat wordmark is replaced by a 3D wordmark with the same letterforms, in the same place and at the same size, with no jump or flash.
2. **Given** the 3D wordmark is shown, **When** the visitor moves the pointer over the hero, tilts a phone or scrolls, **Then** the letters respond subtly (a slight turn and moving light), always staying fully legible as "CUTLER".
3. **Given** the light theme, **When** the 3D wordmark is shown, **Then** it reads as dark letters on white; **given** the dark theme, **Then** as white letters on `#222222`; and **given** a phone with the full-bleed photo, **Then** as white letters over the photo and its veil. A theme change updates it without a reload.
4. **Given** wide screens, **When** the photo frame overlaps the lower right of the wordmark, **Then** the frame is still in front of the letters, as with the flat wordmark.
5. **Given** the hero scrolls away, **When** the wordmark leaves the screen, **Then** it drifts sideways as today and the 3D drawing pauses while it is off screen.
6. **Given** the 3D wordmark is shown, **When** a screen reader or the page's text is read, **Then** the logo is announced once, with the same label as the flat one, and the 3D drawing itself is hidden from assistive technology.
7. **Given** the 3D wordmark is shown, **When** the visitor uses the keyboard, **Then** nothing in it takes focus, and tabbing, the Book button and scrolling work as before.

---

### User Story 3 - The 3D never hurts the site (Priority: P3)

The 3D variant is optional weight. It must not slow the page, drain a phone's battery, heat the device, or leave the visitor with a broken or blank logo if conditions change after it started.

**Why this priority**: These are guard rails that protect the site's speed, SEO, battery use and accessibility goals; they apply to the other two stories.

**Independent Test**: Compare the page's loading metrics with and without the feature, throttle the connection after load, lose the 3D view's context, resize and rotate the device, and leave the tab in the background.

**Acceptance Scenarios**:

1. **Given** the feature is added, **When** the home page's loading metrics are measured on a mid-range phone profile, **Then** they are not worse than before for the first paint, the largest content paint, layout shift or the size of the code every visitor downloads.
2. **Given** the tab is in the background or the hero is off screen, **When** time passes, **Then** the 3D wordmark does not keep using the processor or graphics chip.
3. **Given** the 3D view is lost (graphics reset, memory pressure), **When** it cannot be restored, **Then** the flat wordmark comes back without a visible gap.
4. **Given** the frame rate stays low after the 3D wordmark starts, **When** this is detected, **Then** it steps down to a simpler drawing or back to the flat wordmark.
5. **Given** the window is resized or the device is rotated, **When** the hero changes size, **Then** the 3D wordmark keeps matching the flat one's size and position, without distortion.
6. **Given** the visitor has not consented to analytics, **When** the 3D wordmark loads or runs, **Then** it sets no cookies, stores nothing, and makes no request to any third-party service.

---

### Edge Cases

- A browser that does not report the connection (Safari, iPhone): it is allowed 3D if every other signal and the frame-rate test pass; a slow real connection there is covered by the small download size (SC-002) and by the 3D code loading after everything else.
- The connection or device qualifies at load but the visitor turns on Save-Data, or reduced motion, while the page is open: the flat wordmark returns.
- Visitor's browser has no WebGL, or WebGL is blocked by a privacy setting: flat wordmark, silently.
- Very large or very small screens, and zoomed text: the 3D wordmark scales with the hero exactly as the flat one does.
- The page is restored from the browser's back-forward cache or the visitor returns to the tab: the wordmark is whichever is correct for the current conditions, never both, never blank.
- Print and forced-colors modes: the flat wordmark is shown.
- The visitor navigates to another page and back: no leftover 3D drawing and no duplicate wordmark.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST deliver the flat wordmark in its first HTML and paint, unchanged in look, position, size, and animation from today, regardless of device or connection.
- **FR-002**: The 3D wordmark MUST replace the flat one only after the page has loaded and the browser is idle, and only when all of these hold: Save-Data is off; where the browser reports a connection type, it is 4G or better (a browser that reports nothing, such as Safari on iPhone, is not blocked for that); where it reports device cores or memory, they are enough; 3D drawing is available; reduced motion is not requested; and a short real frame-rate test at the start of the 3D drawing is passed. If any signal is negative, or the test fails, the flat wordmark stays.
- **FR-003**: The 3D code MUST NOT be downloaded for a visitor who fails a check that can be made before downloading (Save-Data, a reported slow connection or weak device, no 3D support, reduced motion); for any other visitor it MUST load as one separate download after the page's own content, never before it. The frame-rate test runs after that download, so a visitor who fails it has downloaded the code but still sees the flat wordmark.
- **FR-004**: The 3D wordmark MUST use the same letterforms as the official logo wordmark (derived from the owner's logo, not redrawn), shown as extruded solid letters with lighting, so that it reads unmistakably as CUTLER at every angle it can reach.
- **FR-005**: The 3D wordmark MUST occupy exactly the box the flat wordmark occupies. Swapping flat to 3D MUST NOT move or resize anything on the page, and MUST NOT flash.
- **FR-006**: The 3D wordmark MUST follow the theme and the hero's color rules: letters in the page's text color on white and `#222222` grounds, white over the phone photo; the accent color MUST NOT be used as text or as a line. A theme change MUST update it without a reload.
- **FR-007**: The photo frame on wide screens MUST remain in front of the wordmark; the white wordmark on phones MUST remain in front of the photo and below the veil's text.
- **FR-008**: The 3D wordmark MUST keep the load rise and the sideways drift as the hero scrolls away, and the header logo handoff (the header's small logo hidden while the hero wordmark is on screen) MUST work the same with it.
- **FR-009**: The wordmark MUST respond subtly to pointer movement, device tilt (where available without a permission prompt) or scroll. The response MUST be small, MUST NOT block the page's interaction, and MUST NOT be needed to read the wordmark.
- **FR-010**: The 3D drawing MUST pause while the hero is off screen or the tab is hidden, and MUST be fully removed when the visitor leaves the page.
- **FR-011**: The logo MUST be exposed to assistive technology once, with the existing label in the visitor's language; the 3D drawing MUST be hidden from assistive technology, MUST NOT be focusable, and MUST NOT trap keyboard focus or capture scrolling or touch gestures.
- **FR-012**: If the 3D wordmark cannot start, is lost, or runs poorly, the page MUST return to the flat wordmark without a visible error or a gap, and MUST NOT retry in a loop.
- **FR-013**: If the connection or preferences stop qualifying while the page is open (Save-Data or reduced motion turned on), the page SHOULD return to the flat wordmark.
- **FR-014**: The feature MUST NOT set cookies, store data on the visitor's device, send personal data anywhere, or use any third-party service or hosted file; all of its files are served by the site itself.
- **FR-015**: The feature MUST NOT change the wordmark anywhere else: the header logo, the footer, the barber pages, the loader, and sharing images stay flat.
- **FR-016**: The design documentation MUST record that "Depth without 3D" is reversed for the home hero (with the date and the conditions), and the plan MUST state the need for any new dependency before it is added.
- **FR-017**: The feature MUST have no effect on structured data, metadata, hreflang or the text content of the page, and both locales MUST behave identically.

### Key Entities

- **Capability check**: The decision, made in the visitor's browser, of whether the 3D variant is allowed: connection quality, data-saving preference, device strength, 3D availability and motion preference. It has two outcomes: flat (default) or 3D.
- **Wordmark (flat)**: The existing traced logo wordmark drawn in the current text color; always present first, and always the fallback.
- **Wordmark (3D)**: The same letterforms as solid, lit letters with depth, drawn in the hero's box on qualifying devices only.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For visitors who fail a pre-download check, the home page downloads no 3D-related file at all (verified with Save-Data on, with reduced motion, without 3D support, and with a reported 3G connection).
- **SC-002**: On a mid-range phone profile, the home page's first paint, largest content paint and layout shift are no worse than before the feature, and the code every visitor downloads for the page grows by no more than 1 KB.
- **SC-003**: When a qualifying visitor's wordmark changes from flat to 3D, nothing on the page moves or resizes (no layout shift attributable to it), and the swap is not noticeable as a flash.
- **SC-004**: On qualifying devices, including a recent iPhone, the 3D wordmark appears within 3 seconds of the page becoming interactive on a fast connection, and keeps a smooth frame rate (at least 50 frames per second on a recent phone and a recent laptop) while the hero is on screen.
- **SC-005**: In the 3D, flat, light, dark, phone, wide and both-language combinations, 100% of the checks for color, contrast, overlap with the photo, and the header logo handoff pass.
- **SC-006**: When the 3D wordmark is forced to fail (blocked download, lost graphics context, no 3D support), the visitor still sees a complete flat wordmark in 100% of cases and no console error reaches the visitor.
- **SC-007**: Screen reader and keyboard checks find exactly one logo announced and no new focus stops on the home page.

## Assumptions

- "Powerful device" is judged from what the browser reports where it reports anything (processor cores of at least 4, memory of at least 4 GB, connection of 4G) and always by a short frame-rate test, which is the only check available on iPhone and Safari. The 3D download is kept small (budget set in the plan) because speed cannot be measured there.
- The 3D wordmark is built from the existing traced logo wordmark file, so the owner supplies nothing new; the look of the depth (thickness, lighting, response) is tuned in the plan and approved by the developer and the owner before release.
- The depth is a modest extrusion with soft lighting, in the brand's flat colors, not a glossy metal or neon effect; it should still feel like the "sign, up close".
- The new 3D dependency is stated and justified in the plan, not here. It is used on the home hero only, in one separate download.
- Analytics are unchanged: no new event is added by this feature.
- Content of the page (headline, tagline, Book button) is unchanged; the photo rotation is unchanged.


## Extended scope: other 3D elements

**Status: story 4 was built (the "barber pole" wipe, 1.3 s) and removed on 2026-12-15: on an iPhone its canvas and the wordmark canvas started together, shared the GPU, both measured about 33 ms per frame, and the frame-time gate sent the wordmark back to the flat version. The owner of the site chose the wordmark over the photo effect, so the hero photos use the crossfade again. Stories 5 and 6 are draft and not built. Tilting headings, Book button and barber cards were tried and dropped.**

These stories add to the hero wordmark above. The same rules apply to all of them: the flat version is the server-rendered default and the fallback, the 3D version is optional, nothing shifts when it takes over, it is hidden from assistive technology, and nothing here sets cookies or stores data.

### User Story 4 - The hero photos change with a depth transition (Priority: P4) - removed

On a qualifying device the four hero photos, which now crossfade, change with a short transition that has depth (the next photo is revealed by a "barber pole" wipe of diagonal bands on the real photo). The same photo order, timing and crops as today.

**Independent Test**: on a qualifying device, watch the hero photo change; block the 3D code and confirm the crossfade; confirm reduced motion keeps the first photo.

**Acceptance Scenarios**:

1. **Given** a qualifying device, **When** the hero changes photo, **Then** the transition shows depth, keeps the photo's focus point crop, and ends on the next photo exactly as the flat version would show it.
2. **Given** a non-qualifying device or a failure, **When** the photo changes, **Then** the existing crossfade runs.
3. **Given** the page is rendered, **When** it first paints, **Then** the first photo is in the HTML as today (the largest content paint is not delayed).

### User Story 5 - Contact icons with depth that tilt (Priority: P5)

In the contact section the phone and social icons are shown as small solid versions of the same shapes, in the text color. They tilt on pointer hover (devices with a pointer) or by themselves on a timer (touch-only devices), and are flat at rest.

**Independent Test**: on a desktop, hover an icon; on a phone, wait; confirm each icon is still one link with its accessible name and a comfortable touch target, in both themes and both languages.

**Acceptance Scenarios**:

1. **Given** a qualifying device, **When** the pointer is over an icon, **Then** that icon tilts toward the pointer and settles back when it leaves.
2. **Given** a touch-only device, **When** time passes, **Then** the icons tilt in turn on a timer and rest in between.
3. **Given** any device, **When** the icons are read or focused, **Then** each link keeps its name, its focus ring and its touch target (the 3D drawing is decorative).
4. **Given** the accent color rule, **When** the icons are shown, **Then** they use the text color, never the accent.

### User Story 6 - The footer logo tilts (Priority: P6)

The footer's framed logo is shown as a solid version of the same lockup that tilts on pointer hover or, on touch-only devices, on a timer. It does not roll.

**Acceptance Scenarios**:

1. **Given** a qualifying device, **When** the pointer is over the footer logo (or on a timer on touch-only devices), **Then** it tilts a few degrees and settles back, and at rest it is identical to the flat logo.
2. **Given** a non-qualifying device, **When** the footer is shown, **Then** the flat logo is shown.

### Additional requirements

- **FR-018**: Only the hero wordmark MAY roll. Every other 3D element MUST only tilt, by at most about 12 degrees, toward the pointer on hover where a pointer exists, and by a timer on touch-only devices; it MUST be flat and match the flat version at rest.
- **FR-019**: All 3D elements on the page MUST share one 3D download and the same capability check, MUST load after idle, and MUST draw only while visible and while moving. The number of simultaneous graphics contexts MUST NOT exceed two (the hero wordmark and one for the page's other elements).
- **FR-020**: The hero photo transition MUST use the owner's real photos only, keep each photo's focus point, and keep the existing order and timing.
- **FR-021**: 3D contact icons MUST keep the existing link, its accessible name, its focus ring and its touch target; the icon drawing MUST be hidden from assistive technology.
- **FR-022**: Where an element has no pointer-hover (touch-only devices), the tilt MUST run on a timer, not on a hover that cannot happen.

## Changes to earlier decisions

- `docs/design.md`, "Depth without 3D" (the hero's depth comes from the photo overlapping the letters): reversed for the home hero only, for qualifying visitors; the photo overlap stays for everyone. Recorded in the design doc's decision log when the plan is approved.
