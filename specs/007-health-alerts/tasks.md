---
description: "Task list for the private health alerts feature"
---

# Tasks: Private health alerts

**Input**: Design documents from `/specs/007-health-alerts/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/alert-message.md](contracts/alert-message.md), [contracts/configuration.md](contracts/configuration.md), [quickstart.md](quickstart.md)

**Tests**: Included, because the plan requires them (grouping, message content, sender safety, `onRequestError`, webhook failure, workflow message).

**Organization**: Grouped by user story. Each phase ends at a review gate (CLAUDE.md): list changed files, run lint, typecheck, format check, tests and build, report the real results, list gaps against the spec, then stop. There is no UI, so run the full set at each gate. Report real command output; never claim a check passed that was not run.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 (site problems), US2 (failed jobs), US3 (grouping), US4 (no noise, no impact), US5 (handover)
- Tasks marked **(manual)** are done outside the code by the developer. Nothing here needs the owner's approval: the bot is the developer's.
- Commits follow Conventional Commits 1.0.0.

## Path Conventions

Single Next.js app in `src/`, scripts in `scripts/`, tests in `tests/unit/`, docs in `docs/`, as in the plan.

## Rules that apply to every task

- No comments of any kind in source, test or config files (`cutler/no-comments`). Reasons live in the spec, plan and docs.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (this version has breaking changes).
- No new npm dependency, page or visible text. Alert text is English and operational (FR-013).
- The bot token and chat id are never logged, never put in an error, never committed. `.env.example` has names and descriptions only.
- A send never throws to its caller, never delays a visitor response beyond the 3 second abort, and never triggers another alert.
- A message holds only what [contracts/alert-message.md](contracts/alert-message.md) allows.

---

## Phase 1: Setup

**Purpose**: confirm the baseline and read the guides, so later failures are attributable.

- [X] T001 Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and `npm run build` on a clean `main` and record the results as the baseline
- [X] T002 [P] Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md` and `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md`, and confirm the `onRequestError` signature and that `after` is allowed in route handlers Then read `node_modules/next/dist/client/components/http-access-fallback/http-access-fallback.js` and the redirect error module beside it, and write down the exact digest strings and any exported check helpers. Use only those in T012.
- [X] T003 (manual) Create a test Telegram bot with BotFather and a private chat with it, and note the chat id for `.env.local` only (`HEALTH_TELEGRAM_BOT_TOKEN`, `HEALTH_TELEGRAM_CHAT_ID`); never commit them

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the message text, the safe sender and the entry point `reportProblem`, without grouping yet.

- [X] T004 [P] Add `HEALTH_TELEGRAM_BOT_TOKEN` (marked SECRET) and `HEALTH_TELEGRAM_CHAT_ID` with descriptions and no values to `.env.example`, following [contracts/configuration.md](contracts/configuration.md)
- [X] T005 [P] Create `src/lib/health/message.ts`: `buildProblemMessage({ kind, route, environment, now })` returning the "CUTLER site problem" text from [contracts/alert-message.md](contracts/alert-message.md). `kind` is one of `server-error`, `webhook-failed`, `cms-read-failed`; `route` has any `?` and what follows removed and is truncated to 120 characters; the whole text is at most 400 characters
- [X] T006 [P] Write `tests/unit/health-message.test.ts`: the fixed layout, truncation to 120 and 400, and hostile input (a route containing `?phone=+380000000000`, an `a@b.com` string) never appears in the output
- [X] T007 Create `src/lib/health/telegram.ts`: `sendTelegram(text)` that returns immediately without calling `fetch` when either variable is missing or empty; otherwise posts `sendMessage` (`chat_id`, `text`, `disable_web_page_preview: true`) with `AbortSignal.timeout(3000)`, one attempt, catches everything, and on any failure logs only `health alert not sent` with an HTTP status or error name. The request URL, token and chat id never reach a log or an error
- [X] T008 Write `tests/unit/health-telegram.test.ts` with a mocked `fetch`: no call when a variable is missing or empty; the body fields; a rejected fetch, a timeout and a non-2xx response all resolve without throwing; every `console` argument is checked to not contain the token or chat id (SC-005)
- [X] T009 Create `src/lib/health/report.ts`: `reportProblem(kind, route)` that builds the message with the environment name from `VERCEL_ENV` or else `NODE_ENV`, and sends it through `sendTelegram`; returns a promise that never rejects. No grouping yet Return without sending when `process.env.NEXT_PHASE === "phase-production-build"`, and check it before the throttle.
- [X] T010 Write `tests/unit/health-report.test.ts` for the call path: the environment name choice, nothing sent when settings are absent, and a send failure does not reject Nothing is sent and no throttle entry is recorded when `NEXT_PHASE` is `phase-production-build`.
- [X] T011 Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against FR-007, FR-008, FR-009, FR-010, then stop

---

## Phase 3: User Story 1 - Learn that the live site is broken (Priority: P1) 🎯 MVP, together with US3

**Goal**: a page or route error, a webhook failure after the signature check, and a Sanity read failure each send one message.

**Independent Test**: [quickstart.md](quickstart.md) section 2, steps 1 and 4.

> US1 alone has no grouping and could send one message per request. Do not enable the settings in production until US3 is done.

- [X] T012 [US1] Create `src/instrumentation.ts` exporting `onRequestError` typed with `Instrumentation.onRequestError` from `next`: it calls `reportProblem("server-error", context.routePath)`, awaited, and ignores errors whose `digest` starts with `NEXT_HTTP_ERROR_FALLBACK` (not-found, forbidden, unauthorized) or `NEXT_REDIRECT`, using the strings recorded in T002. It never reads `request.path`, headers or the error message
- [X] T013 [US1] Write `tests/unit/health-instrumentation.test.ts`: a normal error reports `server-error` with the route pattern; `NEXT_HTTP_ERROR_FALLBACK;404`, `NEXT_HTTP_ERROR_FALLBACK;401`, `NEXT_HTTP_ERROR_FALLBACK;403` and `NEXT_REDIRECT;...` digests report nothing; an error with no digest, and one with another digest, report `server-error`; the report receives no request path, query, headers or error text
- [X] T014 [US1] Edit `src/app/api/revalidate/route.ts`: wrap only the `revalidateTag` loop that follows the signature, body and tags checks in a `try/catch`; on a throw call `after(() => reportProblem("webhook-failed", "/api/revalidate"))` and return `Response.json({ message: "Revalidation failed" }, { status: 500 })`. The 401 and 400 branches stay unchanged and report nothing
- [X] T015 [US1] Write `tests/unit/revalidate-alert.test.ts`: a bad signature, a missing secret and a bad body each report nothing; a valid signature with a throwing `revalidateTag` returns 500 and reports `webhook-failed` once; a normal success reports nothing
- [X] T016 [US1] Edit `fetchTagged` in `src/lib/sanity/queries.ts`: wrap the `sanityClient.fetch` call so that a failure starts `void reportProblem("cms-read-failed", "sanity-read")` and then rethrows the original error unchanged. The `!isSanityConfigured` early return stays silent
- [X] T017 [US1] Write `tests/unit/sanity-read-alert.test.ts`: a rejecting client reports `cms-read-failed` and the same error is rethrown; a success and the unconfigured branch report nothing
- [X] T018 [US1] Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against FR-001, FR-002, FR-003, FR-006, then stop

---

## Phase 4: User Story 3 - One problem, one message (Priority: P2)

**Goal**: repeats of one problem send one message per 15 minutes per instance, bounded in keys and in total.

**Independent Test**: [quickstart.md](quickstart.md) section 2, step 2, and the unit tests below.

- [X] T019 [US3] Create `src/lib/health/throttle.ts`: `createThrottle({ now, windowMs: 900000, maxKeys: 100, maxPerWindow: 10 })` returning `shouldSend(identity)`. Identity is `kind + route`. State per [data-model.md](data-model.md): a `Map<identity, epoch ms>` and a per-window counter; expired entries are dropped on each check; when the map is full, the oldest entry is dropped; the time is recorded in the same synchronous call that returns `true`, so concurrent callers cannot both pass; a failed send does not clear it
- [X] T020 [US3] Write `tests/unit/health-throttle.test.ts` with an injected clock: the second identical call within 15 minutes is dropped; a call after 15 minutes passes; two identities each pass; the 11th distinct identity in a window is dropped; 100 repeats pass exactly once (SC-002); more than 100 distinct identities never grow the map beyond 100
- [X] T021 [US3] Edit `src/lib/health/report.ts` to call one module-level throttle (real clock) before sending, and write the settings-absent check first so unconfigured runs record nothing. Extend `tests/unit/health-report.test.ts`: an identical second report sends once, and a failed first send does not allow an immediate second
- [X] T022 [US3] Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against FR-005, then stop. The production settings may be set after this gate

---

## Phase 5: User Story 2 - Learn that a scheduled job failed (Priority: P1)

**Goal**: a failed EasyWeek check (twice a day) or a failed reviews sync (monthly) sends one message with the job name and the run link; a success sends nothing.

**Independent Test**: [quickstart.md](quickstart.md) section 4.

- [X] T023 [P] [US2] Create `scripts/lib/notify.mjs` exporting `buildJobMessage({ workflow, job, serverUrl, repository, runId, now })` that returns the "CUTLER job failed" text from [contracts/alert-message.md](contracts/alert-message.md), with the run link `<serverUrl>/<repository>/actions/runs/<runId>` and an ISO time
- [X] T024 [US2] Create `scripts/notify-failure.mjs`: reads `HEALTH_TELEGRAM_BOT_TOKEN`, `HEALTH_TELEGRAM_CHAT_ID`, `GITHUB_WORKFLOW`, `GITHUB_JOB`, `GITHUB_SERVER_URL`, `GITHUB_REPOSITORY`, `GITHUB_RUN_ID`; does nothing when either secret is missing or empty; otherwise sends once with a 3 second abort, logs only `health alert not sent` and a status on failure, never the URL or token, and always exits with code 0
- [X] T025 [US2] Write `tests/unit/notify-failure.test.ts`: the message has the workflow, job, run link and time; nothing is sent when a secret is missing; a failing or timing-out send still exits 0 and logs no token
- [X] T026 [P] [US2] Add to `.github/workflows/easyweek-check.yml` a final step `Notify on failure` with `if: failure()` that runs `node scripts/notify-failure.mjs` with `HEALTH_TELEGRAM_BOT_TOKEN: ${{ secrets.HEALTH_TELEGRAM_BOT_TOKEN }}` and `HEALTH_TELEGRAM_CHAT_ID: ${{ secrets.HEALTH_TELEGRAM_CHAT_ID }}`; do not change the schedule or the other steps
- [X] T027 [P] [US2] Add the same step to `.github/workflows/reviews-sync.yml`
- [ ] T028 [US2] (manual) Add the two repository Actions secrets, make each job fail on a test branch with `workflow_dispatch`, and confirm one message each and none from a passing run; then remove the secrets and confirm a failing run still fails and sends nothing Waived on 2026-12-08: the developer will watch the GitHub Actions tab himself, so the failing-run test was not done and FR-004 is verified by unit tests only.
- [X] T029 [US2] Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results (and T028 outcome), list gaps against FR-004, then stop

---

## Phase 6: User Story 4 - No noise from bots and no impact on visitors (Priority: P2)

**Goal**: prove that probes send nothing and that a broken or slow Telegram never changes a response.

**Independent Test**: [quickstart.md](quickstart.md) sections 2 (step 3) and 3.

- [X] T030 [US4] Run `npm run build && npm run start` with the test bot's settings and request `/wp-login.php`, `/.env`, `/nope` and `/en/nope`; confirm no message, and record the result (SC-003)
- [X] T031 [US4] With Telegram blocked (a host that does not answer), a wrong token, and no settings, force the same page error 20 times each and record the median response time. It must be within 100 ms of the no-settings run and the log must show `health alert not sent` at most, never the token. If the blocked run is slower, change `onRequestError` to start the send without awaiting it and record why in the plan (SC-004, SC-005)
- [X] T032 [US4] Count the messages for one forced Sanity read failure that also fails the page. If two arrive (`cms-read-failed` and `server-error`), record it in the spec's Assumptions as accepted, as the plan says; if more than two arrive, fix the cause before the gate
- [X] T033 [US4] Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results and the T030 to T032 outcomes, list gaps against FR-006, FR-008, FR-009, then stop

---

## Phase 7: User Story 5 - Hand the alerts to the owner (Priority: P3)

**Goal**: moving alerts to another chat or bot takes two values and under 10 minutes.

**Independent Test**: [quickstart.md](quickstart.md) section 5.

- [X] T034 [US5] Write `docs/health-alerts.md`: what is alerted and what is not; creating a bot with BotFather and finding the chat id; where the two values go (hosting production scope only, and the repository's Actions secrets); a test message command that does not print the token; how to rotate the token; how to hand the bot and chat to the owner; how to turn alerts off; the 15 minute grouping and its limits. Names only, no values
- [ ] T035 [US5] (manual) Follow `docs/health-alerts.md` from scratch with a second bot and chat, time it against SC-006 (under 10 minutes), and fix any unclear step in the doc Deferred on 2026-12-08: the bot stays with the developer for the first year (until 2027-12-08) to monitor support, so this timed run happens when it is handed over.
- [X] T036 [US5] Review gate: list changed files, run lint, typecheck, format check, tests and build, report real results, list gaps against FR-012, then stop

---

## Phase 8: Polish and cross-cutting

- [X] T037 [P] Add the alerting rule to `CLAUDE.md` in one line (health alerts via two env vars, no personal data, see `docs/health-alerts.md`) and keep it consistent with the constitution
- [X] T038 [P] Update `specs/007-health-alerts/spec.md` Status from Draft to Implemented only after every gate above has reported real results Done 2026-12-08 with two steps waived by the developer (T028, T035 and the live check in T039); they are not claimed as passed.
- [X] T039 (manual) Set the two production-scope variables in hosting and the two Actions secrets with the real bot, and run [quickstart.md](quickstart.md) sections 2 to 4 once against the live site Status 2026-12-08: the two secrets are added in hosting and in the repository (reported by the developer); the live check was waived on 2026-12-08 (the first real error is the proof).
- [X] T040 Final run of `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` and `npm run build`; report the real output and any gap against the spec

---

## Dependencies and order

- Phase 1 then Phase 2, which blocks everything else.
- US1 (Phase 3) and US3 (Phase 4) are done in that order and shipped together; US3 edits `report.ts` from Phase 2.
- US2 (Phase 5) depends only on Phase 1 and the shared contract, not on `src/lib/health/`, so it can run in parallel with Phases 3 and 4.
- US4 (Phase 6) verifies Phases 2 to 4 and comes after them. US5 (Phase 7) comes after the code is stable. Phase 8 is last.
- Within a phase, tests follow the code they cover; `[P]` tasks touch different files.

## Parallel examples

- Phase 2: T004, T005 and T006 together; T007 and T008 follow T005.
- Phase 5: T023 and, once it exists, T026 and T027 together.
- Phase 5 can be handed to a second pass while Phases 3 and 4 are in review.

## Implementation strategy

1. MVP: Phases 1 to 4 (US1 and US3). This gives useful, non-flooding alerts for the site itself.
2. Add Phase 5 (failed jobs), then Phase 6 to prove the safety claims, then Phase 7 handover.
3. Set the production variables (T039) only after Phase 4's gate, and turn them on last.
4. Stop at every review gate, as CLAUDE.md requires.
