# Implementation Plan: Private health alerts

**Branch**: to be created from `main` (`feat/health-alerts`) | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-health-alerts/spec.md`

## Summary

A private Telegram message is sent when the live site hits an unexpected server error, when the publish webhook fails after its signature check, when a Sanity read fails, or when the EasyWeek check or reviews sync workflow fails. The site side is one small module (`src/lib/health/`) plus Next's `instrumentation.ts` `onRequestError` hook; the workflow side is one dependency-free script run by a failure-only step. Repeats are grouped by an in-memory map per instance (15 minutes per problem, bounded keys and a per-window cap). No database, no new npm dependency, no page change.

## Technical Context

**Language/Version**: TypeScript strict on Node 26 LTS (site); plain ESM `.mjs` for the workflow script, like the other files in `scripts/`

**Primary Dependencies**: none new. Built-in `fetch` and `AbortSignal.timeout`; Next's `instrumentation.ts` (`onRequestError`, read from `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md`) and `after` from `next/server`

**Storage**: N/A. Only a module-level `Map` in each server instance (grouping memory, lost on restart)

**Testing**: Vitest unit tests (throttle with an injected clock, message builder, sender with a mocked `fetch`, `onRequestError` classification, revalidate route failure after a valid signature, the workflow script's message). No Playwright change; no page changes

**Target Platform**: the existing Next.js 16 deployment on Node runtime; GitHub Actions for the two workflows

**Project Type**: web application (single Next.js app) plus repository scripts

**Performance Goals**: zero added work on the happy path (the module is only reached on an error); sends never block a response beyond a 3 s abort and are dropped on failure

**Constraints**: token and chat id never logged; messages carry only kind, route pattern, environment, time (or job name and run link); no comments in code (`cutler/no-comments`); English alert text

**Scale/Scope**: one small site; at most 10 alerts per instance per 15 minutes

## Constitution Check

*GATE: passes before research and after design.*

| Principle | Result |
|---|---|
| I Spec-First | Pass. Spec 007 exists; code starts after `/speckit-tasks` |
| II Simplicity | Pass. No database, admin or CMS. New external service (Telegram Bot API) has a stated need: the owner and developer need push notice of failures, and there is no other channel. No new npm dependency; no new abstraction beyond one module |
| III Bilingual | Pass. No visitor-facing text changes. Alert text is operational (FR-013) and English |
| IV EasyWeek | Pass. Only the failure of the existing check job is reported; no booking behavior touched |
| V No Invented Content | Pass. No business content |
| VI Privacy | Pass. Messages exclude query strings, headers, bodies, IPs, cookies; route pattern replaces the concrete URL; tests assert it |
| VII SEO/Fast | Pass. No page, markup or script change; alerting runs only on error paths and off the response path |
| VIII Design | Not applicable (no UI) |
| IX Ownership and Secrets | Pass. Two env vars, names only in `.env.example`; handover steps in `docs/health-alerts.md`. The bot is the developer's and moves to the owner by changing two values. The bot is not a business-owned account |

No violations, so Complexity Tracking is empty.

## Design decisions

- **Hook point for page and route errors**: `src/instrumentation.ts` exports `onRequestError`. It reports kind `server-error` with `context.routePath` (the route pattern, not the URL) and `context.routeType`. Next does not call it for 404 responses, which covers FR-006; it additionally ignores errors whose digest or class marks them as not-found or redirect.
- **Sending**: `src/lib/health/telegram.ts` posts `sendMessage` to the Bot API with a 3 s `AbortSignal.timeout`, catches everything, and on failure logs only the constant `health alert not sent` plus an HTTP status or error name. The request URL (which holds the token) is never logged or put in an error.
- **Response path**: in `onRequestError` the send is started without awaiting it (measured on 2026-12-08: awaiting it delayed the first failing response by 3 s when Telegram did not answer, breaking SC-004; without awaiting it was 18 ms against 12 ms with alerts off). On a host that freezes an instance right after the response, a started send may be dropped; that is accepted. In the webhook route the send uses `after()`. In the Sanity read wrapper (`fetchTagged`, inside `'use cache'`) the send is also started without awaiting and the original error is rethrown unchanged, so visitors get exactly today's behavior.
- **Grouping** (the P2 story): `src/lib/health/throttle.ts` keeps `Map<key, lastSentAt>`. Key is `kind + route`. The time is written before the send starts, so concurrent calls cannot both pass. A failed send still uses its window. Expired keys are dropped on each check; the map holds at most 100 keys. A per-window cap of 10 alerts per instance bounds bursts of different problems. The clock is injected for tests.
- **Webhook**: in `src/app/api/revalidate/route.ts` the tag loop after the signature and body checks is wrapped; on a throw the route reports kind `webhook-failed` and returns 500. Failures before that point (no secret, bad signature, bad body) never alert.
- **Sanity reads**: `fetchTagged` in `src/lib/sanity/queries.ts` wraps the fetch, reports kind `cms-read-failed` with the calling function's name as the route, and rethrows. A single failure may also surface through `onRequestError` as a page error; those are two different kinds, so a failure can send two messages. This is accepted and bounded by the cap; `/speckit-tasks` includes a check that measures it.
- **Workflows**: `scripts/notify-failure.mjs` (built on `scripts/lib/notify.mjs`, which builds the message) runs as a final step with `if: failure()` in `easyweek-check.yml` and `reviews-sync.yml`. It reads `HEALTH_TELEGRAM_BOT_TOKEN`, `HEALTH_TELEGRAM_CHAT_ID`, the job name and the run URL from GitHub's built-in variables, always exits 0, and does nothing when the secrets are absent. A run that fails because the check found drift is a failure by design and alerts too.
- **Environment name**: `VERCEL_ENV` when present, otherwise `NODE_ENV`. Settings are placed only in the production scope; preview and local runs have none, so they stay silent.
- **Build time**: `reportProblem` does nothing when `process.env.NEXT_PHASE === "phase-production-build"`. Build failures stop the deploy and are visible in the hosting log.
- **Config**: both variables read from `process.env` at call time; absent means a silent no-op.

## Project Structure

### Documentation (this feature)

```text
specs/007-health-alerts/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── alert-message.md
│   └── configuration.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── instrumentation.ts              # onRequestError
├── app/api/revalidate/route.ts     # report after the signature check (edit)
└── lib/
    ├── health/
    │   ├── report.ts               # reportProblem(kind, route): config, throttle, send
    │   ├── throttle.ts             # per-instance grouping, caps
    │   ├── message.ts              # fixed message text
    │   └── telegram.ts             # sendMessage with timeout, safe logging
    └── sanity/queries.ts           # fetchTagged reports then rethrows (edit)

scripts/
├── notify-failure.mjs              # failure step for the two workflows
└── lib/notify.mjs                  # message for a failed job

.github/workflows/
├── easyweek-check.yml              # add failure step (edit)
└── reviews-sync.yml                # add failure step (edit)

docs/health-alerts.md               # create the bot, set secrets, hand over, rotate
.env.example                        # two new names with descriptions (edit)

tests/unit/
├── health-throttle.test.ts
├── health-message.test.ts
├── health-telegram.test.ts
├── health-report.test.ts
├── health-instrumentation.test.ts
├── revalidate-alert.test.ts
└── notify-failure.test.ts
```

**Structure Decision**: the existing single Next.js app with `src/lib/<area>/`, `scripts/` and `tests/unit/`. The workflow script cannot import the TypeScript module, so the job message is built separately in `scripts/lib/notify.mjs`; both share the contract in [contracts/alert-message.md](contracts/alert-message.md).

## Complexity Tracking

No constitution violations.
