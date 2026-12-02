# Research: Hero wordmark 3D

- **Decision**: gate on what the browser reports and never block on a missing report; Safari and iOS rely on the frame-rate test. **Rationale**: owner wants 3D on iOS; `navigator.connection` is absent in WebKit and Firefox. **Alternatives**: require 4G everywhere (excludes iOS); user-agent lists (fragile).
- **Decision**: extrude `logo-wordmark.svg` at runtime with `SVGLoader` + `ExtrudeGeometry`. **Rationale**: the file is the owner's traced logo, 7 KB, 1 path with 7 even-odd subpaths (six letters, one counter in the R), already served by the site. **Alternatives**: precomputed geometry JSON (bigger than the SVG, one more file to keep in step).
- **Decision**: perspective camera whose rest pose covers the flat wordmark's box exactly. **Rationale**: no jump on swap (FR-005); real depth appears on tilt. **Alternatives**: orthographic (no perspective cue).
- **Decision**: unlit front faces in the exact text color, lit sides. **Rationale**: the front must match the theme color at rest; lighting only needs to show on the sides. **Alternatives**: fully lit material (front color drifts with the light).
- **Decision**: draw on demand, pause off screen. **Rationale**: battery and heat (SC-004, spec US3). **Alternatives**: a constant animation loop.
- **Decision**: pointer response on all devices; device tilt only where no permission prompt is needed. **Rationale**: iOS asks permission for motion data; a prompt on the hero would be intrusive.
- **Decision**: plain dynamic `import()` in an effect, as in `ShopMap`. **Rationale**: `next/dynamic` with `ssr: false` only works in Client Components and cannot fail quietly (`node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`).
