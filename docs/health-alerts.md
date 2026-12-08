# Health alerts

A private Telegram bot sends a short message to one chat when something breaks on the live site or in one of the scheduled jobs. There is no database, no admin page and no history: the chat is the only record. Messages never carry visitor data.

Spec: `specs/007-health-alerts/`.

## What sends a message

| Kind in the message | When |
|---|---|
| `server-error` | A page or route fails with an unexpected server error |
| `webhook-failed` | The Sanity publish webhook (`/api/revalidate`) fails **after** its signature was accepted |
| `cms-read-failed` | A read of business content from Sanity fails |
| Job failed (EasyWeek check) | The "EasyWeek check" workflow fails; it runs twice a day, so drift between the Studio and EasyWeek alerts too |
| Job failed (Reviews sync) | The "Reviews sync" workflow fails; it runs once a month |

## What never sends a message

- Missing files and unknown pages (404), and other expected client errors such as forbidden or unauthorized.
- Redirects.
- A webhook call with a wrong or missing signature.
- The production build (a failed build already stops the deploy and shows in the hosting log).
- A successful job.
- The site being completely unreachable, or a job that never starts: nothing runs to report it. Watch the Actions tab and the hosting dashboard for those.

## What a message contains

Only the kind, the route pattern (for example `/[locale]/page`, never the real address or its query string), the environment name and the time. For a job: the workflow name, the job id, a link to the run and the time. Never request bodies, headers, cookies, addresses, error text, the token or the chat id.

## Grouping

- The same problem (kind plus route) sends at most one message per 15 minutes per running instance.
- One instance sends at most 10 messages per 15 minutes in total. The rest are dropped.
- Two instances can each send one message for the same problem.
- One Sanity failure that also breaks a page sends two messages, one `cms-read-failed` and one `server-error`.
- Job failures are not grouped: one failed run is one message.
- A message is started without waiting for it, so it never slows a page. On a host that freezes an instance right after the response, a message may be lost.

## The two settings

| Name | Meaning |
|---|---|
| `HEALTH_TELEGRAM_BOT_TOKEN` | **Secret.** Token of the bot, from BotFather |
| `HEALTH_TELEGRAM_CHAT_ID` | Number of the chat that receives the messages |

Both are needed. If either is missing or empty, alerts are off and nothing else changes. Never commit them and never paste them into an issue, a chat or a log.

## Set it up

1. In Telegram open `@BotFather`, send `/newbot` and follow the questions. Copy the token it gives you.
2. Optional: `/setuserpic` and upload a square picture.
3. Open the new bot and send it `/start`. For a group, add the bot to the group and write one message there.
4. Put the token in `.env.local` as `HEALTH_TELEGRAM_BOT_TOKEN=` (the file is not committed).
5. Find the chat id and add it as `HEALTH_TELEGRAM_CHAT_ID=` in `.env.local`:

   ```text
   node --env-file=.env.local -e 'const t=process.env.HEALTH_TELEGRAM_BOT_TOKEN;const j=await (await fetch(`https://api.telegram.org/bot${t}/getUpdates`)).json();console.log([...new Set((j.result??[]).map(u=>(u.message??u.my_chat_member)?.chat).filter(Boolean).map(c=>c.type+" "+c.id))].join("\n"))'
   ```

   A private chat id is a positive number; a group id is negative. If the list is empty, send the bot another message and run it again.
6. Hosting (Vercel): Project, Settings, Environment Variables. Add both names for **Production only** (leave Preview and Development unchecked, so previews and local runs stay silent). Redeploy, because a new value is read only by a new deployment.
7. GitHub: the repository, Settings, Secrets and variables, Actions, "New repository secret". Add both names. The two workflows read them.

## Check that it works

Send a test message without printing the token:

```text
node --env-file=.env.local -e 'const r=await fetch(`https://api.telegram.org/bot${process.env.HEALTH_TELEGRAM_BOT_TOKEN}/sendMessage`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chat_id:process.env.HEALTH_TELEGRAM_CHAT_ID,text:"CUTLER alert test"})});console.log(r.status)'
```

`200` means the message was delivered to the chat. After a deployment, a failed run of a workflow started by hand ("Actions", the workflow, "Run workflow", on a branch where the check fails on purpose) should produce a "job failed" message, and a passing run none.

## Move the alerts to another chat or bot

To change who receives them, replace the two values in both places (hosting Production and the Actions secrets) and redeploy.

- **Same bot, another chat:** add the bot to the new chat, write a message there, find the new chat id as in "Set it up", and replace `HEALTH_TELEGRAM_CHAT_ID`.
- **Owner's own bot (full handover):** the owner creates a bot with their own Telegram account as in "Set it up" steps 1 to 3, and the two new values replace the old ones in hosting and in the Actions secrets. After that the developer's bot can be deleted in BotFather with `/deletebot`. The owner should enter the values themselves, or the developer should do it with their approval, because hosting and the repository's secrets are changed.

## Rotate the token

In BotFather send `/revoke` and choose the bot. Put the new token in hosting Production and in the Actions secrets, then redeploy. Until then alerts stop, which is safe.

## Turn alerts off

Delete either variable in hosting Production and redeploy, and delete the Actions secrets. Nothing else needs to change.

## If a message does not arrive

- The server log shows `health alert not sent` followed by a status number or an error name, for example `404` (wrong token), `400` (wrong chat id), or `TimeoutError` (Telegram did not answer within 3 seconds). The log never shows the token or the chat id.
- No log line at all means alerts are off: one of the two values is missing in that environment, or the problem was grouped with one already reported in the last 15 minutes.
- A failed job with no message usually means the Actions secrets are missing. The job still fails as before.
