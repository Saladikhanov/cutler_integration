# Research: Private health alerts

No `NEEDS CLARIFICATION` items remained in the plan. These are the decisions that needed checking.

## 1. Catching server errors

- **Decision**: export `onRequestError` from `src/instrumentation.ts`.
- **Rationale**: the Next.js docs in `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md` define it for server errors in render, route, action and proxy. It receives `context.routePath` (a pattern such as `/app/[locale]/page`), `routeType` and the error, which is enough to build a key without a visitor-specific URL. The `error` may be re-wrapped by React, so classification relies on `digest` and `routeType`, not on the original class.
- **Alternatives**: `error.tsx` boundaries (client-side, miss route handlers); a third-party tracker such as Sentry (new dependency and service, personal data risk, rejected by constitution II and VI).

## 2. Not alerting on probes

- **Decision**: rely on Next not calling `onRequestError` for not-found responses, and additionally skip errors that are not-found or redirect signals.
- **Rationale**: a missing file or unknown path is a 404, not a server error. The proxy matcher in `src/proxy.ts` already leaves files with dots alone.
- **Alternatives**: a path allow/deny list (fragile and grows over time).

## 3. Sending without slowing a page

- **Decision**: Telegram Bot API `sendMessage` over built-in `fetch`, `AbortSignal.timeout(3000)`, all errors caught. Start the send without awaiting it inside `onRequestError` (awaiting it made the first failing response wait the full 3 s when Telegram hung, measured 2026-12-08), use `after()` in the route handler, start-and-forget inside the `'use cache'` read wrapper.
- **Rationale**: no dependency; a slow Telegram costs at most 3 s on an already failed request. `after` is documented for route handlers and server components; it is not used inside cached functions, so there the send is fire-and-forget and best effort.
- **Alternatives**: a queue or background function (new service, rejected); `@vercel/functions` `waitUntil` (new dependency, not needed).
- **Token safety**: the Bot API puts the token in the URL path, so the sender never logs or rethrows the URL, and logs only a constant text with a status code or error name. A unit test fails if any log argument contains the token.

## 4. Grouping

- **Decision**: module-level `Map` per instance. Key `kind + route`. 15 minute window, written before sending, kept even if the send fails. At most 100 keys, expired keys dropped on each check. At most 10 alerts per window per instance.
- **Rationale**: matches the spec's "per instance" and constitution II (no database). The cap of 10 is a plan detail by owner decision on 2026-12-08, not a spec requirement.
- **Alternatives**: shared storage for exact cross-instance grouping (a database or KV service, rejected); fingerprinting by error message (would put message text, possibly personal, into keys and miss grouping when text varies).

## 5. Job failures

- **Decision**: a final `if: failure()` step in each workflow runs `node scripts/notify-failure.mjs`. It builds the text from `GITHUB_WORKFLOW`, `GITHUB_JOB`, `GITHUB_SERVER_URL`, `GITHUB_REPOSITORY` and `GITHUB_RUN_ID`, sends with the same timeout, and always exits 0.
- **Rationale**: `if: failure()` runs only when an earlier step failed; a success sends nothing. Exit 0 means a missing or wrong setting never changes the job result (spec story 2, scenario 4).
- **Alternatives**: a separate workflow on `workflow_run` (extra file, and extra trigger delay); a marketplace Telegram action (third-party code receiving the token, rejected).
- **Note**: the existing check intentionally fails on drift between the Studio and EasyWeek, so drift alerts too. This is the point of the feature.

## 6. Schedule fact check

The reviews sync runs monthly (`0 6 1 * *`), and the EasyWeek check twice a day (`0 5,11 * * *`). The spec input said "weekly" and "daily"; the spec was corrected on 2026-12-08.

## 7. Settings by environment

- **Decision**: alerts need both `HEALTH_TELEGRAM_BOT_TOKEN` and `HEALTH_TELEGRAM_CHAT_ID`. Set them only in the production scope of hosting and in repository secrets. The message carries `VERCEL_ENV` (or `NODE_ENV`) so a misplaced setting is visible.
- **Rationale**: preview deployments and local runs are silent by absence, with no extra switch to forget.
