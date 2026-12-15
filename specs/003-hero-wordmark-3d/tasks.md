# Tasks: Hero wordmark with real depth (3D)

- [x] T001 Add `three` and `@types/three` (exact versions) to package.json
- [x] T002 [US1] `src/lib/wordmark-3d.ts`: `canUseWordmark3D` and `readSignals`; `tests/unit/wordmark-3d.test.ts`
- [x] T003 [US1] `src/components/HeroWordmark3D.tsx`: gate, idle load, state machine, quiet fallback; wire into `src/app/[locale]/page.tsx`
- [x] T004 [US2] `src/components/HeroWordmark3DCanvas.tsx`: extruded letters, camera fitted to the box, color from the text color, pointer light, intro and frame-rate test
- [x] T005 [US2] `src/app/globals.css`: ready state, print and forced-colors
- [x] T006 [US3] Pause off screen and when hidden, context loss, resize, cleanup, frame-rate monitor
- [x] T007 `tests/e2e/wordmark-3d.spec.ts`: flat fallback cases and 3D swap
- [x] T008 `docs/design.md`: reverse "Depth without 3D" for the home hero; record the budget
- [x] T009 Lint, typecheck, format, unit tests; measure the chunk size; report gaps against the spec

Notes: the glint, the roll and the solid sides replaced the first idea (a pointer tilt, grain and shaded sides) after review; the loader is the shared `use3dUpgrade` hook. The hero photo transition (story 4) was added afterwards and removed on 2026-12-15 (see the spec status); contact icons and the footer logo (stories 5 and 6) are not part of these tasks.
