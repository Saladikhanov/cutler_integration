# Data model: Private health alerts

Nothing is stored. These are in-memory shapes only.

## Problem

| Field | Type | Rule |
|---|---|---|
| `kind` | one of `server-error`, `webhook-failed`, `cms-read-failed` | fixed list; no free text |
| `route` | string | route pattern (for example `/[locale]/page`) or the reading function's name; never a concrete URL, never a query string; truncated to 120 characters |

Problem identity is `kind` + `route`. It is the grouping key.

## Throttle state (per running instance)

| Field | Type | Rule |
|---|---|---|
| `sentAt` | `Map<identity, epoch ms>` | at most 100 entries; entries older than 15 minutes are dropped on each check |
| `windowSent` | count of alerts sent in the current 15 minute window | capped at 10 |

State transitions for one call to report a problem:

1. Settings absent, or the production build phase: stop, nothing recorded.
2. Identity present and younger than 15 minutes: drop.
3. Window count at 10: drop.
4. Otherwise record `sentAt = now`, count it, then send (the record stays even if the send fails).

## Alert

| Field | Type | Rule |
|---|---|---|
| `kind` or `job` | string | problem kind, or workflow and job name |
| `route` or `runUrl` | string | route pattern, or link to the failed run |
| `environment` | string | `VERCEL_ENV` or `NODE_ENV`; `github-actions` for jobs |
| `time` | ISO 8601 UTC | when the alert was built |

No other field is allowed in a message (see [contracts/alert-message.md](contracts/alert-message.md)).
