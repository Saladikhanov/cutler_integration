# Contract: alert message

Plain text, no markup mode, English, at most 400 characters. Sent with the Telegram Bot API `sendMessage` (`chat_id`, `text`, `disable_web_page_preview: true`).

## Site problem

```text
CUTLER site problem
Kind: server-error
Route: /[locale]/page
Environment: production
Time: 2026-12-08T10:15:00Z
```

`Kind` is one of `server-error`, `webhook-failed`, `cms-read-failed`.

## Failed job

```text
CUTLER job failed
Job: EasyWeek check (check)
Run: https://github.com/<owner>/<repo>/actions/runs/<id>
Time: 2026-12-08T05:03:00Z
```

## Must never appear

Query strings, request bodies, headers, cookies, IP addresses, error messages or stack traces, the bot token, the chat id, any visitor input. Tests build messages from hostile input (a path with `?phone=...`, an error message with an email) and assert none of it is present.

## Sender behavior

- One attempt, 3 second abort, no retry.
- On any failure logs only `health alert not sent` and an HTTP status or error name.
- Never throws to the caller.
