# Quickstart: validating the 3D wordmark

Prerequisites: `nvm use`, `npm install`, `npm run build`, `npm run start`.

1. **Unit**: `npm test`. The gate's table of signal combinations passes.
2. **Static checks**: `npm run lint`, `npm run typecheck`, `npm run format:check`.
3. **Baseline (flat) cases**, open `/` and `/en`: scripts off; Save-Data on; `effectiveType` forced to `3g` (DevTools network throttling or a script override); reduced motion on; WebGL disabled. Expected: flat wordmark, no request for the 3D chunk (Network tab).
4. **3D case**: a desktop Chrome and an iPhone (or Safari) on Wi-Fi. Expected: after load and a moment, the wordmark gains depth with no jump; the pointer moves the light; the chunk is one file at or under 200 KB gzipped.
5. **Themes and layouts**: light and dark, phone width (white over photo) and wide (photo frame in front), both locales. Expected: colors as the flat wordmark; theme toggle updates the 3D without reload.
6. **Header handoff**: scroll until the wordmark is under the header: the header's small logo appears as before; scroll back.
7. **Failure paths**: block the chunk request; simulate context loss (`WEBGL_lose_context`). Expected: flat wordmark, no visible error.
8. **Accessibility**: a screen reader announces the logo once; Tab skips the canvas; scrolling by touch on the wordmark works.
9. **Performance**: Lighthouse (`npm run lhci`) on mobile: no regression in LCP, CLS or total blocking time against the baseline recorded before the change.
