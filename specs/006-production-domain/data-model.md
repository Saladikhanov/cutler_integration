# Data model: Production domain setup

No stored data is added. These are the values the code derives.

## Site address

| Field | Rule |
|---|---|
| source | `NEXT_PUBLIC_SITE_URL`, public, not a secret; documented in `.env.example` |
| default | `https://cutler.com.ua` when unset or empty |
| normalization | trimmed; `https://` added when no scheme; no trailing slash in the origin; no path |
| used by | `metadataBase`, sitemap entries, robots sitemap link |

## Public page

| Page | Ukrainian path | English path | Listed in sitemap |
|---|---|---|---|
| Home | `/` | `/en` | always |
| Privacy | `/privacy` | `/en/privacy` | always |
| Barbers list | `/barbers` | `/en/barbers` | only when at least one barber exists |
| Barber | `/barbers/<slug>` | `/en/barbers/<slug>` | only when that barber is complete |

The slug is the same in both languages.

## Page address set

For a page in language L: canonical = own path in L; alternates = `uk`, `en`, `x-default` (the Ukrainian path). A page that is not indexable (an incomplete barber, the not-found page) has none.

## Deployment checklist step (document, not data)

Fields: order, action, who does it (owner or developer), owner approval needed (yes or no), how to verify. Lives in `docs/domain-launch.md`.
