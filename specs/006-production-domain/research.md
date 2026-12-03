# Research: Production domain setup

Sources are the Next.js docs shipped in `node_modules/next/dist/docs/01-app/` and checks against the live deployment on 2026-12-03.

## D1 Site address helper

- **Decision**: one module reads `NEXT_PUBLIC_SITE_URL`, trims it, adds `https://` when the scheme is missing, and falls back to `https://cutler.com.ua`; it also builds a locale path (`/` and `/en`, `/privacy` and `/en/privacy`, and so on).
- **Rationale**: the variable is already named in `.env.example` and plan 001 but unused. A default of the production domain means a forgotten setting never produces a localhost or temporary host in production (spec FR-001, scenario 4).
- **Alternatives**: no default (a missing value would break the build or emit relative links, rejected); defaulting to the `vercel.app` address (rejected, it is the address we want search engines to stop preferring).

## D2 Where the base and the alternates live

- **Decision**: `metadataBase` in the `[locale]` layout; `alternates` in each page's `generateMetadata`, as relative paths.
- **Rationale**: the docs state `metadataBase` applies to the segment and below and resolves relative URL fields (`generate-metadata.md`, `metadataBase` and `alternates`). A relative path without `metadataBase` is a build error, which makes a missing base impossible to miss. The layout cannot know the page path, so alternates cannot be set there.
- **Alternatives**: absolute URLs in every page (more code, same result); the next-intl `alternateLinks` option (currently `false` in `src/i18n/routing.ts`, emits headers rather than the head links the constitution names, and does not cover the sitemap; rejected, left off).

## D3 hreflang set

- **Decision**: `uk`, `en`, and `x-default` pointing to the Ukrainian page; canonical is the page's own address in its own language.
- **Rationale**: Ukrainian is the default locale (`routing.defaultLocale`), unprefixed. Each language page is canonical for itself, not for the other.

## D4 Sitemap and robots

- **Decision**: `src/app/sitemap.ts` and `src/app/robots.ts`. The sitemap's `url` is the Ukrainian address and `alternates.languages` carries `uk` and `en`; no `lastModified` (we have no reliable date, spec edge case). Robots: `allow: /`, `disallow: /api/`, `sitemap` as a full address.
- **Rationale**: the docs describe both files as cached route handlers, and the sitemap docs show `alternates.languages` for localized entries (`sitemap.md`). Reading barbers through the existing cached query keeps it refreshing with the existing tags (spec FR-006). The existing proxy matcher excludes dotted paths, so `/robots.txt` and `/sitemap.xml` are not locale-redirected.
- **To check at build**: that reading a `'use cache'` query from the sitemap handler works under Cache Components, and that a CMS failure falls back to the fixed pages (FR-007). If not, wrap the barber read so an error yields an empty list.
- **Alternatives**: static `sitemap.xml` (cannot follow barbers); a sitemap index (one site, a handful of pages, rejected).

## D5 Incomplete barbers

- **Decision**: a barber page that is not complete keeps its `noindex`, sets no alternates and is not in the sitemap; the barbers list page, which is indexable, and its sitemap entry exist whenever at least one barber exists (the page and its navigation link follow that rule today, 001 FR-026); only complete barbers get their own sitemap entry.
- **Rationale**: matches 001 FR-026 and the code's `isBarberComplete`; it avoids a canonical pointing from a page that asks not to be indexed.

## D6 Preview deployments (FR-008a)

- **Result 2026-12-03**: a preview deployment sends `X-Robots-Tag: noindex` on every path by itself, so no rule of our own was needed.
- **Decision**: verify first. Check the response headers of a preview deployment, or of any non-production deployment, for `X-Robots-Tag: noindex`. Only if it is absent, add an explicit rule keyed on the Vercel environment value, producing `X-Robots-Tag: noindex` for non-production.
- **Rationale**: I believe Vercel adds `noindex` to preview deployments by itself, but that is from memory and not in the Next.js docs, so it is a task, not an assumption. 001 T011 also plans to deploy only the production branch, in which case previews may not exist at all.
- **Alternatives**: `robots.txt` disallow for previews (rejected as the only measure: a blocked crawler never sees `noindex` and a linked page can still be listed).

## D7 Old address

- **Decision**: no redirect (owner, 2026-12-03). Because the production deployment answers on both hosts, canonical to `cutler.com.ua` is what tells search engines which one counts.
- **Consequence**: the site address must be the same value on both hosts, which it is (one production environment variable).

## D8 404

- **Decision**: no new page and no change. Live check: `/nope`, `/en/nope` and `/barbers/_none` answer 404; the first carries `noindex`. A test pins this behaviour (FR-008).
- **Note**: `/barbers/_none` is the placeholder param used when no barbers exist; it must stay 404.

## D9 DNS and email

- **Decision**: the checklist adds only the records Vercel asks for the bare domain and `www`. It never changes the nameservers, and keeps every existing record. A mail test (send and receive) comes before and after.
- **Rationale**: the owner said the company email is a plain Gmail address, so no mailbox should depend on the domain, but the DNS panel has not been inspected yet.
- **Not decided here**: the actual record names and values; Vercel shows them when the domain is added (Open Question 2).

## D10 Search Console

- **Decision**: verify the property by the DNS method that does not touch the site, as a domain property, or by the HTML tag method; choose when doing it with the owner's Google account. Submit `https://cutler.com.ua/sitemap.xml` afterwards. Both choices need the owner's Google account (owner-access-plan Step 3).
