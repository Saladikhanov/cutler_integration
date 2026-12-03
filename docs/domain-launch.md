# Domain launch: cutler.com.ua

Spec: [specs/006-production-domain](../specs/006-production-domain/spec.md). The site address in code comes from `NEXT_PUBLIC_SITE_URL` and defaults to `https://cutler.com.ua`.

The domain is registered at nic.ua in the owner's account. The company email is a Gmail address, so nothing on the domain depends on mail. The records nic.ua created by default (`mail`, `ftp`, the `MX` record) stay untouched.

Rules for every step:

- Steps in business-owned accounts (nic.ua, Google, Sanity) are done by the owner or with his approval.
- Never paste the nic.ua "Domain code" (auth-code) anywhere. It is only for moving the domain to another registrar.
- No real DNS value, login or secret goes into this repository. Vercel shows the current values for the project.
- The old address `cutler-integration.vercel.app` stays up with no redirect. Its pages name `cutler.com.ua` as canonical once the code from spec 006 is deployed.

## Status

Done on 2026-12-03 (developer, in the owner's nic.ua account with his agreement):

- [x] Domain `cutler.com.ua` and `www.cutler.com.ua` added to the Vercel project; the bare domain is connected to Production and `www` redirects to it with a 308.
- [x] Name servers at nic.ua switched from the parking servers to the NIC.UA name servers.
- [x] At nic.ua: the `@` A record set to the value Vercel shows for the bare domain, the parking `www` A record deleted, a `www` CNAME added with the value Vercel shows; TTL 3600.
- [x] The new name servers and records are visible on public resolvers; Vercel itself already serves `https://cutler.com.ua/` (200) and `https://www.cutler.com.ua/` (308 to the bare domain) when DNS is bypassed.
- [x] The code from spec 006 and spec 001 US6 is deployed (PR 28); `NEXT_PUBLIC_SITE_URL` no longer points at the `vercel.app` address. Live checks passed against `cutler.com.ua`: `www` redirects with a 308, `robots.txt` and `sitemap.xml` (11 pages) name the domain, the head carries canonical, alternates, Open Graph and `HairSalon` data, the share image answers, unknown paths return 404. A preview deployment sends `x-robots-tag: noindex`.
- [x] Sanity: the domain is added to the allowed origins and the publish webhook points at it (step 8).
- [x] Search Console: Domain property for `cutler.com.ua` verified with a TXT record at nic.ua (keep it); `https://cutler.com.ua/sitemap.xml` submitted, status Success, 11 pages discovered (step 9).
- [x] The Studio's `seoDefaults` (title and description in both languages) are published; the logo share card is approved and used because `shareImage` is empty.
- [ ] Some resolvers still return the old parking address until their cached name server record expires (up to 8 hours from the change); the domain already works on resolvers that have refreshed, for example a phone on mobile data.
- [ ] Steps 10 and 11 (GA4 data stream, Business Profile website address) and the 14 and 30 day checks (steps 12 and 13).

## Steps

Who: **O** owner, **D** developer. Approval: whether the owner must say yes first.

| # | Step | Who | Approval | Verify |
|---|---|---|---|---|
| 1 | Confirm the nic.ua account and the domain are in the owner's name | O | n/a | The account name in nic.ua is the owner's; recorded 2026-12-03 |
| 2 | Optional: send and receive a test email on the company address (baseline). The company email is a Gmail address, so nothing on the domain depends on it | O | no | Both directions work |
| 3 | In Vercel, add `cutler.com.ua` (connected to Production) and `www.cutler.com.ua` (308 redirect to `cutler.com.ua`) | D | yes | Both appear in Project > Settings > Domains with the right redirect |
| 4 | At nic.ua, use the NIC.UA name servers, then in DNS records change `@` A and replace `www` A with a CNAME, using the values Vercel shows; leave `mail`, `ftp` and `MX` alone | D with O's account | yes | `dig +short A cutler.com.ua` and `dig +short CNAME www.cutler.com.ua` return Vercel's values; Vercel shows both domains as valid |
| 5 | Wait until the domain answers over a secure connection | D | no | `curl -sI https://cutler.com.ua/` returns 200; `curl -sI https://www.cutler.com.ua/` returns 308 with `location: https://cutler.com.ua/` |
| 6 | Optional: repeat the email test | O | no | Both directions still work |
| 7 | Deploy the code from spec 006 (canonical, hreflang, sitemap, robots). The default address is already the domain, so no environment variable is needed; check Project > Settings > Environment Variables: if `NEXT_PUBLIC_SITE_URL` exists with the `vercel.app` address, change it to `https://cutler.com.ua` (or delete it) before this deploy, because it overrides the default; redeploy after changing it | D | no | The live checks in [quickstart.md](../specs/006-production-domain/quickstart.md) pass |
| 8 | Sanity: add `https://cutler.com.ua` to the project's allowed origins; point the publish webhook to `https://cutler.com.ua/api/revalidate` (same secret) | O or D with O's approval | yes | Publish a harmless change in the Studio; the site shows it without a deploy |
| 9 | Search Console: add a Domain property for `cutler.com.ua`, verify it with the TXT record at nic.ua (do not remove it later), submit `https://cutler.com.ua/sitemap.xml` | O (D gets a role later, see owner-access-plan) | yes | Sitemap status "Success"; the home page inspection shows canonical and alternates |
| 10 | Analytics: add the domain to the GA4 data stream; keep the consent rules as they are | O | yes | Consent banner still gates analytics (001 T109) |
| 11 | Business Profile: set the website address to `https://cutler.com.ua/` | O | yes | The listing shows the new address |
| 12 | After 14 days: Search Console reports no duplicate-without-canonical or alternate-language errors (spec SC-004) | D | no | Report in Search Console |
| 13 | After 30 days: `site:cutler.com.ua` shows both home pages and no `cutler-integration.vercel.app` pages (spec SC-005) | D | no | Search result |

## Order matters

Do steps 3 to 6 before step 7. Until the domain answers, a site that names `https://cutler.com.ua` as canonical would point search engines at an address that does not respond.

## If something breaks

- **The domain does not answer after a day:** in nic.ua check that the name servers list the NIC.UA servers, and that the `@` and `www` records match what Vercel shows. Click the refresh icon in Vercel.
- **Email stops:** the `MX`, `mail` and `ftp` records at nic.ua are the originals; restore them if they were changed.
- **Roll back to the parking page:** at nic.ua set `@` and `www` back to the parking address shown in the nic.ua default template. The Vercel address keeps working throughout.

## Open items

- The Vercel project is still in the developer's team. Moving it, with the domain and variables, to a team the owner owns is 001 T113.
- Search Console, GA4 and Business Profile access for the developer follows [owner-access-plan.md](../specs/001-cutler-website-mvp/owner-access-plan.md).
