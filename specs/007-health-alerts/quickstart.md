# Quickstart: validate health alerts

## Prerequisites

- Node from `.nvmrc` (`nvm use`), `npm install`.
- A test Telegram bot (BotFather) and a private chat with it; the chat id.
- In `.env.local`: `HEALTH_TELEGRAM_BOT_TOKEN` and `HEALTH_TELEGRAM_CHAT_ID`. Never commit them.

## 1. Automated checks

```text
npm run lint && npm run typecheck && npm run format:check && npm test && npm run build
```

Unit tests cover grouping, message content, the sender, `onRequestError`, the webhook failure and the workflow message. No Playwright change is needed.

## 2. Site problem (manual, `npm run build && npm run start`)

1. Make a page throw (temporarily break a Sanity read by setting a wrong dataset, or add a throwing test route that is not committed). Open it: one message arrives with Kind `server-error` or `cms-read-failed`.
2. Reload it 20 times: no second message within 15 minutes.
3. Request `/wp-login.php`, `/.env` and `/nope`: no message.
4. POST to `/api/revalidate` with a wrong signature: no message. With a valid signature and a forced failure: one `webhook-failed` message and a 500 response.

## 3. Safety

1. Set a wrong token. Pages still render at normal speed; the server log shows only `health alert not sent` and a status, never the token.
2. Remove both variables. Errors behave as before and nothing is sent.

## 4. Jobs

1. In a test branch, make the check step fail and run the workflow by hand (`workflow_dispatch`): one message with the job name and run link. A passing run sends none.
2. Repeat for the reviews sync.
3. Remove the repository secrets and fail a run: the job still fails as before and sends nothing.

## 5. Handover

Point both variables at another chat and repeat step 2.1; the message arrives there only. Target: under 10 minutes following `docs/health-alerts.md` (SC-006).
