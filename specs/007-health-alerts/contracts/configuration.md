# Contract: configuration

| Name | Where set | Meaning |
|---|---|---|
| `HEALTH_TELEGRAM_BOT_TOKEN` | hosting (production scope only) and the repository's Actions secrets | SECRET. Token of the alert bot from BotFather |
| `HEALTH_TELEGRAM_CHAT_ID` | same places | Identifier of the private chat or group that receives alerts |

- Both are needed. If either is missing or empty, alerts are off and nothing fails.
- Both are listed in `.env.example` with a description and no value.
- No other setting, no feature flag.
- Handover: create or reuse a bot, add it to the owner's chat, replace the two values in hosting and in Actions secrets, send a test alert as in [quickstart.md](../quickstart.md). Details go in `docs/health-alerts.md`.
