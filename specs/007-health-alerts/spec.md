# Feature Specification: Private health alerts

**Feature Branch**: to be created from `main` before implementation (no branch yet)

**Created**: 2026-12-08

**Status**: Implemented (job-failure alerts not exercised on GitHub, owner handover deferred to 2027-12-08)

**Input**: User description: "Private health alerts for CUTLER, sent to a separate Telegram bot owned by the developer and transferable to the business owner. No database, no admin area, no personal data in messages (constitution VI). Alert when: an unexpected server error happens in a page or route (onRequestError), the Sanity webhook /api/revalidate fails after the signature check, a Sanity content fetch fails, or the daily EasyWeek check or weekly reviews sync workflow fails. Group repeated errors so one problem sends one alert per 15 minutes per instance. Ignore bot probes for missing files. Environment variables HEALTH_TELEGRAM_BOT_TOKEN and HEALTH_TELEGRAM_CHAT_ID, listed in .env.example with descriptions only. A message never throws or slows a page, and the bot token is never logged."

**Correction (2026-12-08)**: the input says "daily" and "weekly"; the real schedules are twice a day (EasyWeek check) and once a month (reviews sync), and this spec uses those.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Learn that the live site is broken (Priority: P1)

The person responsible for the site (the developer now, the owner after transfer) receives a short private message in a Telegram chat when something unexpected breaks on the live site: a page or route fails with a server error, the content publish webhook fails after its signature was accepted, or a read of business content from the CMS fails.

**Why this priority**: Today a broken page or stale content is found only when a visitor or the owner notices. Early notice protects bookings, which are the site's main conversion.

**Independent Test**: With the alert chat configured, force a server error on a page, a webhook failure and a CMS read failure; each produces one message naming the kind of problem and the affected route, with no visitor data.

**Acceptance Scenarios**:

1. **Given** alerts are configured, **When** a page or route throws an unexpected server error, **Then** one message arrives stating the kind of problem, the route path and the time.
2. **Given** a publish webhook request with a valid signature, **When** the refresh it triggers fails, **Then** one message arrives stating that the content refresh failed.
3. **Given** a valid signature is missing or wrong, **When** the webhook rejects the request, **Then** no alert is sent, because that is a probe and not a fault of the site.
4. **Given** a read of business content from the CMS fails, **When** the failure reaches the visitor as a page error, **Then** one message arrives for the failed read and, because the page failed too, one for the page error. The visitor sees exactly what they see today.

---

### User Story 2 - Learn that a scheduled job failed (Priority: P1)

The responsible person receives a message when the twice-daily EasyWeek check or the monthly reviews sync fails to run to completion, so stale barber availability or stale reviews are noticed within hours or within a month and not by chance.

**Why this priority**: These jobs run unattended and a failure is otherwise silent until someone reads the workflow list.

**Independent Test**: Make each job fail on purpose; each produces one message naming the job and linking its run. A successful run sends nothing.

**Acceptance Scenarios**:

1. **Given** the EasyWeek check fails, **When** the workflow ends, **Then** one message names the job and links to that run.
2. **Given** the monthly reviews sync fails, **When** the workflow ends, **Then** one message names the job and links to that run.
3. **Given** a job succeeds, **When** the workflow ends, **Then** no message is sent.
4. **Given** alert settings are missing for a job, **When** the job fails, **Then** the job still fails as it does today and the missing settings do not change its result.

---

### User Story 3 - One problem, one message (Priority: P2)

When the same problem repeats (for example a broken page hit by many visitors), the responsible person gets one message for it per 15 minutes per running instance, not one per request.

**Why this priority**: Without grouping, one broken page can flood the chat and bury real alerts, or get the bot throttled.

**Independent Test**: Trigger the same error 50 times within 15 minutes; one message arrives. Trigger a different error; it gets its own message. After 15 minutes the same error alerts again.

**Acceptance Scenarios**:

1. **Given** an alert was sent for a problem, **When** the same problem recurs within 15 minutes on the same instance, **Then** no further message is sent.
2. **Given** the 15 minutes have passed and the problem recurs, **When** it is raised again, **Then** a new message is sent.
3. **Given** two different problems occur, **When** they are raised within the same 15 minutes, **Then** each sends its own message.

---

### User Story 4 - No noise from bots and no impact on visitors (Priority: P2)

Automated probes for files that do not exist (such as scanners requesting admin or config paths) never produce alerts. Sending an alert never makes a page slower, fails a page or leaks the bot token.

**Why this priority**: Probes hit every public site all day; alerting on them would make the channel useless. Visitors must never pay for the monitoring.

**Independent Test**: Request several missing files and unknown paths; no message arrives and responses are unchanged. Break the alert chat settings or make Telegram unreachable; pages render as usual and logs contain no token.

**Acceptance Scenarios**:

1. **Given** a request for a missing file or unknown page, **When** the site answers "not found", **Then** no alert is sent.
2. **Given** Telegram is slow, unreachable or rejects the message, **When** an alert is attempted, **Then** the visitor's response is neither delayed nor failed.
3. **Given** an alert fails to send, **When** the failure is logged, **Then** the log contains no token and no personal data.
4. **Given** the alert settings are absent (local development, preview), **When** an error occurs, **Then** nothing is sent and nothing fails.

---

### User Story 5 - Hand the alerts to the owner (Priority: P3)

The developer can move the alerts to the business owner by changing which chat receives them and, if wanted, which bot sends them, without changing code.

**Why this priority**: The bot starts as the developer's but the business owner keeps ownership of business accounts.

**Independent Test**: Follow the documented steps to point alerts at a different chat; the next alert arrives there.

**Acceptance Scenarios**:

1. **Given** the settings are changed to another bot and chat, **When** the next problem occurs, **Then** the message arrives in the new chat and not the old one.

---

### Edge Cases

- A burst of different errors at once: each distinct problem alerts once per window; the total sent stays bounded so the chat is not flooded.
- A new server instance starts: grouping is per instance, so the same problem can alert once from each instance within a window; this is accepted.
- The alert message itself fails: it is dropped after one attempt and never retried in a way that blocks or loops, and a failure to alert never triggers another alert.
- Error text containing a visitor's personal data (a query string, a form value, a header): the message carries only a fixed problem kind and the route path without query string, and never request bodies, headers, cookies or IP addresses.
- A very long route path or error text: the message is shortened to a safe length.
- Preview and local environments: no alerts unless the settings are present, so test traffic does not reach the production chat.
- Telegram's own rate limit: dropped alerts are acceptable; ordinary page behavior is unchanged.
- A job fails before it can report (for example the runner never starts): not detectable by this feature and left to the workflow list.
- Traffic spikes that cause many 404s or 4xx responses: never alerted; only unexpected server-side failures are.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST send a private alert message when an unexpected server error occurs while rendering a page or handling a route.
- **FR-002**: The system MUST send an alert when the content publish webhook fails after its signature check passed, and MUST NOT alert for requests that fail the signature check.
- **FR-003**: The system MUST send an alert when a read of business content from the CMS fails, without changing what the visitor receives today (the existing page or fallback).
- **FR-004**: The system MUST send an alert when the EasyWeek check workflow fails (it runs twice a day), and when the monthly reviews sync workflow fails; each message names the job and links to the failed run. A successful run MUST send nothing.
- **FR-005**: The system MUST group repeated occurrences of the same problem so that one problem sends at most one alert per 15 minutes per running instance. A problem is identified by its kind and route, not by visitor-specific details.
- **FR-006**: The system MUST NOT alert for requests to missing files or unknown pages ("not found"), nor for other expected client errors.
- **FR-007**: An alert message MUST contain only: the problem kind, the route path without query string, the environment name and the time. It MUST NOT contain personal data, request bodies, headers, cookies, IP addresses, query strings or secrets (constitution VI).
- **FR-008**: Sending an alert MUST NOT delay, fail or change any visitor response, and a failure to send MUST NOT throw into the caller or trigger another alert.
- **FR-009**: The system MUST NOT log the bot token or the chat identifier, including in failure logs.
- **FR-010**: Alerts MUST be configured only through two settings, `HEALTH_TELEGRAM_BOT_TOKEN` and `HEALTH_TELEGRAM_CHAT_ID`. When either is absent, the feature MUST do nothing and cause no error. Both are listed in `.env.example` with names and descriptions only.
- **FR-011**: The system MUST NOT add a database, an admin area or any stored alert history; the only state is the short-lived grouping memory of a running instance.
- **FR-012**: Changing the two settings MUST be enough to move alerts to a different chat or bot, and the steps for doing so, creating the bot and handing it to the owner MUST be documented.
- **FR-013**: Alert text MUST be a fixed, short, plain-language form that works for the developer and the owner; because it is operational and never shown to visitors, it is exempt from the uk/en visitor-copy rules and is written in one language chosen in the plan.
- **FR-014**: The feature MUST NOT change any visitor-facing page, content, copy, metadata or analytics, and MUST add no third-party script to any page.

### Key Entities

- **Alert**: One message about one problem. Attributes: problem kind, route path (or job name and run link), environment, time. Holds no personal data.
- **Problem identity**: The kind plus route (or job) used to decide that two occurrences are the same problem for grouping.
- **Alert channel**: The private chat and bot that receive messages; owned by the developer at first, transferable to the owner.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For each of the five trigger types (page or route error, webhook failure after signature check, CMS read failure, failed EasyWeek check, failed reviews sync), a forced failure produces exactly one message of its own kind within one minute (a CMS read failure that also breaks a page produces two, one of each kind).
- **SC-002**: 100 repeats of the same problem within 15 minutes on one instance produce exactly one message.
- **SC-003**: 100 requests for missing files or unknown pages produce zero messages.
- **SC-004**: With Telegram unreachable or the settings wrong, the median response time of 20 requests to a failing page is within 100 ms of the same requests with alerts off, and no request fails because of an alert.
- **SC-005**: A review of messages and logs produced in all tests finds zero tokens, chat identifiers, query strings, headers or personal data.
- **SC-006**: A person who has never seen the setup can move alerts to a new chat by following the documentation in under 10 minutes.

## Assumptions

- The two settings are provided as secrets in hosting and in the repository's workflow secrets; the developer creates the bot and chat, and the owner receives the bot and chat later. Creating them is outside the code and needs no owner approval, but handing over follows constitution IX.
- Alerts on the live site apply to the production environment; preview and local runs have no settings and stay silent.
- Grouping memory lives only inside a running instance and resets when the instance restarts; one alert per instance per window is acceptable and exactness across instances is not required.
- Telegram is an acceptable external destination because messages contain no personal data; it is not an analytics tool and loads no script in any page.
- Uptime monitoring from outside (the site being entirely unreachable) is out of scope; this feature reports errors the running site or the jobs can see.
- Alert language is chosen in the plan; the default is English with plain technical terms.
- The existing EasyWeek check (twice a day) and monthly reviews sync workflows keep their current schedule and behavior; only a failure notice is added.
- Alerts are skipped during the production build; a failed build already stops the deploy and shows in the hosting log.
- A CMS read failure that also breaks a page sends two alerts (one of each kind); measured on 2026-12-08 as exactly two, and accepted.
- The bot and chat stay with the developer for the first year after launch (until 2027-12-08), to monitor support. Handing them to the owner is a later step that follows `docs/health-alerts.md`; the bot is not a business-owned account.
