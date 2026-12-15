# Implementation Plan: Hero wordmark with real depth (3D)

**Branch**: `feat/hero-wordmark-3d` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-hero-wordmark-3d/spec.md`

## Summary

The home hero keeps its server-rendered flat wordmark (`Logo`, a CSS mask over `logo-wordmark.svg`). A small client component, `HeroWordmark3D`, sits next to it inside the same box. It makes a cheap pre-download decision (Save-Data, reported connection type, reported cores and memory, reduced motion), waits for the page's load and an idle moment, then `import()`s a separate chunk, `HeroWordmark3DCanvas`. That chunk uses Three.js to extrude the exact outline of `logo-wordmark.svg` into solid letters, draws them on a transparent canvas that covers the flat wordmark's box, runs a short frame-rate test, and only then fades the flat wordmark out. Anything that goes wrong returns to the flat wordmark. This is the same loader and fallback pattern as the shop map (`ShopMap` + `ShopMapCanvas`).

## Technical Context

**Language/Version**: TypeScript strict, React 19.3, Next.js 16.4 (App Router, Cache Components), Node 26 LTS

**Primary Dependencies**: existing stack, plus **`three` (new, exact-pinned) and `@types/three`** (see "Dependency need")

**Storage**: none. Nothing is stored on the visitor's device (FR-014).

**Testing**: Vitest for the pure decision function; Playwright for the fallback paths, the swap and the accessibility checks; a manual and Lighthouse pass for performance (see [quickstart.md](quickstart.md)).

**Target Platform**: current Chrome, Edge, Firefox and Safari (including iOS) on phones and desktops; WebGL1 or WebGL2.

**Project Type**: web application (one Next.js app).

**Performance Goals**: no change to first paint, largest content paint or layout shift; at least 50 fps while the hero is on screen on a recent phone and laptop.

**Constraints**: the 3D chunk is at most 200 KB gzipped (budget, measured after the build) and is the only place that imports `three`; the main bundle for the home page grows by at most 1 KB; no third-party hosts; no cookies or storage.

**Scale/Scope**: one component pair, one stylesheet block, one pure helper, one design-doc update.

## Dependency need (constitution II)

- **Need**: real extruded, lit letters with perspective and a pointer-driven light cannot be done with CSS (no true depth or lighting, no way to follow the logo's curves in 3D) or by faking layers of masked copies (a stack of 20+ elements per frame, visible stepping, heavy on the compositor).
- **Why `three`**: it extrudes an SVG outline (`SVGLoader` + `ExtrudeGeometry`) with bevels, handles holes in letters (the R), and manages the WebGL context. Writing our own extrusion, triangulation and WebGL setup would be more code and more bugs than the dependency. Used with named imports only, so unused parts are dropped.
- **Alternatives rejected**: react-three-fiber and drei (extra dependencies and a reconciler for one static scene); a pre-rendered video or sprite sheet (no real response to light, large files, no theme switching); raw WebGL (see above); CSS 3D layered copies (see above).
- **Containment**: `three` is imported only in `HeroWordmark3DCanvas.tsx`, a separate chunk loaded by dynamic `import()` after the gate. The main bundle never includes it.

## Constitution Check

| Principle | Check |
|-----------|-------|
| I. Spec-first | Spec 003 written and clarified; this plan follows it. |
| II. Simplicity | One dependency, justified above; no service, no CMS change. |
| III. Bilingual | No new text. The existing `Common.logoLabel` is the only label, announced once by the flat logo; the canvas is `aria-hidden`. |
| V. No invented content | Letterforms come from the owner's traced logo. |
| VI. Privacy | No cookies, storage, analytics event or third-party request (FR-014). The capability check reads browser properties only and sends nothing. |
| VII. SEO, mobile, accessible, fast | The flat wordmark stays in the server HTML; the 3D loads after idle; budgets above; reduced motion respected; canvas is inert. |
| VIII. Design system | Colors come from the existing tokens through the computed text color; the accent is not used. `docs/design.md` is updated (decision log and hero section). |

No violations. Post-design recheck: unchanged.

## Design

### Gate (pure function, `src/lib/wordmark-3d.ts`)

`canUseWordmark3D(signals)` takes `{ saveData, effectiveType, deviceMemory, hardwareConcurrency, reducedMotion }` (each optional except `reducedMotion`) and returns true unless: `reducedMotion`; `saveData === true`; `effectiveType` is present and not `"4g"`; `deviceMemory` is present and below 4; `hardwareConcurrency` is present and below 4. Missing values never block (Safari, iOS). Pure, so Vitest covers every combination. A separate `readSignals()` reads them from `navigator` and `matchMedia`.

### Loader (`src/components/HeroWordmark3D.tsx`, client)

- Rendered inside the wordmark's `.rise` wrapper, after `<Logo>`, in a `relative` box: `<div className="relative" data-wordmark-3d={state}>`.
- State machine: `flat` (default, also the server state) → `loading` → `ready`; any failure → `flat` permanently for this page view (no retry loop, FR-012).
- Effect: check `canUseWordmark3D`; wait for `document.readyState === "complete"`, then `requestIdleCallback` (timeout 3 s) or a 1.5 s timeout where it is missing (Safari); re-check the gate; `import()` the canvas chunk.
- Listens for `change` on the reduced-motion media query and on `navigator.connection` (where present) and returns to `flat` if the gate turns negative (FR-013).
- Renders the canvas component only while `loading` or `ready`; the chunk calls `onReady` after its frame-rate test passes (the flat wordmark then fades out through the `data-wordmark-3d="ready"` attribute) and `onFail` otherwise.

### Canvas chunk (`src/components/HeroWordmark3DCanvas.tsx`, client, the only `three` importer)

- **Geometry**: fetch `/brand/logo-wordmark.svg` (the site's own 7 KB file), parse with `SVGLoader`, build shapes with the even-odd fill rule (the file uses `evenodd`), extrude with a depth of about 14% of the letter height and a thin bevel, center and flip the Y axis. Front faces use an unlit material in the exact text color, so at rest the wordmark matches the flat one; side faces use a lit material in the text color mixed 45% toward mid grey (visible against both grounds).
- **Camera**: perspective, with its distance fixed and its field of view computed so the front face at rest covers exactly the flat wordmark's box (FR-005). The canvas is larger than the box (extra margin on every side, the clip-path in the hero already lets the wordmark overflow sideways) so tilted sides and the bevel are not cut.
- **Color**: read `getComputedStyle(box).color` at start, on resize (the phone/wide switch changes the text color) and on theme change (observer on `<html>` attributes plus the color-scheme media query), then update the two materials (FR-006).
- **Light and motion**: ambient light plus one directional light that follows the pointer (and device tilt where `DeviceOrientationEvent` works without a permission prompt; iOS needs a prompt, so it is not used there); the letters turn at most about 6 degrees. An intro swing of about 1 s plays once and doubles as the frame-rate test. Rendering is on demand: a frame is drawn only while the pose is still easing to its target, so an idle hero uses no graphics time.
- **Frame-rate test and monitor**: during the intro, record frame times; after 10 warm-up frames, if the median frame time is over 40 ms (under 25 fps) call `onFail`, so a steady 30 fps, as iOS Low Power Mode gives, still passes (changed on 2026-12-15; it was 22 ms). After that, if the average over any 90 consecutive drawn frames is over 45 ms (under about 22 fps), call `onFail`.
- **Lifecycle**: `IntersectionObserver` and `visibilitychange` pause drawing; `webglcontextlost` calls `onFail`; the cleanup disposes geometry, materials and the renderer and calls `forceContextLoss()`; `ResizeObserver` keeps the canvas matched to the box.
- **Accessibility**: `<canvas aria-hidden="true">` with `pointer-events: none`, no tabindex; the flat logo keeps `role="img"` and its label (it is only made transparent, never removed).

### Styles (`src/app/globals.css`)

- `[data-wordmark-3d="ready"] > [role="img"]` goes transparent with a short fade (no change under reduced motion, which never reaches this state anyway); `@media print, (forced-colors: active)` hides the canvas and keeps the flat wordmark.
- The canvas is absolutely positioned over the wordmark box with a negative inset for the margin; it sits inside the existing `.rise` and `.drift` wrappers, so the rise and the drift apply to it with no new animation code. It stays below the photo frame and the tagline (the same `z-[2]` group as today).

### Page change (`src/app/[locale]/page.tsx`)

Wrap `<Logo>` and `<HeroWordmark3D />` in one `relative` div inside `.rise`. `data-hero-wordmark`, `HeroLogoWatch` and the init script are untouched.

### Docs

`docs/design.md`: hero section and decision log (2026-12-02: "Depth without 3D" reversed for the home hero, with the conditions); `docs/design.md` mentions the budget. `.env.example` unchanged.

## Project Structure

### Documentation

```text
specs/003-hero-wordmark-3d/
├── spec.md
├── plan.md        # this file
├── research.md
├── quickstart.md
└── tasks.md       # /speckit-tasks
```

No `data-model.md` or `contracts/`: the feature has no stored data and no external interface (the one internal contract, the loader's `onReady` and `onFail` props, is in the plan).

### Source

```text
src/lib/wordmark-3d.ts                      # gate: pure decision + signal reader
src/components/HeroWordmark3D.tsx           # loader (client)
src/components/HeroWordmark3DCanvas.tsx     # three.js scene (separate chunk)
src/app/[locale]/page.tsx                   # wrap Logo, add loader
src/app/globals.css                         # ready state, print/forced-colors
tests/unit/wordmark-3d.test.ts
tests/e2e/wordmark-3d.spec.ts
docs/design.md
package.json / package-lock.json            # three, @types/three
```

## Risks

- **Bundle size on iOS** (no speed signal): kept small by named imports and the 200 KB budget; loads after idle. If measured size is over budget, drop the bevel and lighting model first.
- **Frame-rate test false negatives** on a busy page: the test runs after load and idle, and failing only costs the flat wordmark.
- **Color mismatch at rest** between flat (CSS mask) and 3D (unlit material): the front material is unlit and color-managed off (`ColorManagement` disabled, sRGB output), checked by a screenshot comparison in the quickstart.
- **Edge anti-aliasing seam** during the fade: both are shown together for the fade's 300 ms; acceptable and checked visually.

## As built (2026-12-02)

Changes from the design above, made after reviewing the running page:
- The motion is a roll (each letter flips a full turn in turn, with a light glint sweeping across), repeating every 7 s; there is no pointer or scroll tilt. The sides are one solid tone and unlit; no grain, shading or shadows.
- The canvas draws at rest, transparent, while the frame-rate test runs, then fades in over the flat wordmark (320 ms); only then is the flat one hidden and the first roll started.
- Each letter is its own mesh (the shapes are grouped by their x range), so it turns about its own center. The camera is far (14,000 units) so side walls do not show at rest. Side padding of the canvas is 6 px (a wider canvas made a phone's page scroll sideways).
- The loader, gate and fallback are the shared hook `src/components/use3dUpgrade.ts`.
- Measured: the 3D chunk is about 150 KB gzipped (budget 200 KB); the home page's HTML has no reference to it.
