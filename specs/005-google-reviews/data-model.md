# Data model

Sanity singleton `customerReviews` (`_id: "customerReviews"`, published). Singleton registered in `studio/schemas/index.ts`.

| Field | Type | Written by | Notes |
|---|---|---|---|
| `showOnSite` | boolean, default false | owner only | Master switch for the whole section. Off until the owner turns it on; the job creates the document with it off and never changes it |
| `checkedAt` | datetime | job | Time of the last successful run |
| `sourceUrl` | url | job | The EasyWeek page read |
| `ratingValue` | number 1 to 5 | job | `aggregateRating.ratingValue` as published |
| `reviewCount` | integer, at least 1 | job | `aggregateRating.reviewCount` as published |
| `excerpts[]` | array of objects, at most 20 | job adds and removes; owner edits `hidden` only | See below |

Excerpt object:

| Field | Type | Notes |
|---|---|---|
| `_key` | string | First 16 hex of SHA-256 of `author + "|" + date + "|" + text`; stable, used to de-duplicate |
| `author` | string, optional | Masked: first two letters of the first name followed by `***` (first letter only, then `***`, when the name has two letters or fewer); empty for anonymous. The full name is never stored |
| `date` | date | `datePublished` |
| `text` | text | Verbatim `reviewBody`, trimmed only |
| `lang` | `uk` or `en` | See research D9 |
| `hidden` | boolean, default false | Owner switch; the job never changes it for an existing excerpt |

Rules: only 5-star excerpts with text; sort by `date` descending (ties by `_key`); keep the newest 10 visible plus any the owner hid, at most 20 stored (fallback mode merges with the stored ones instead); the display list is the non-hidden ones; the section renders only when `showOnSite` is on and at least 3 excerpts are visible. All fields except `showOnSite` and each excerpt's `hidden` are read-only in the Studio. Values are validated before writing (rating a number from 1 to 5, count an integer, text not empty).
