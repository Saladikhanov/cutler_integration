# Quickstart: validating the production domain setup

## Before the domain (any time, on the deployment or locally)

1. `nvm use`, `npm install`, `npm run build`, `npm run start`.
2. For each of `/`, `/en`, `/privacy`, `/en/privacy`, `/barbers`, `/en/barbers` (when barbers exist) and one complete barber in both languages: fetch the HTML without scripts and check the four links in [contracts/seo-surface.md](contracts/seo-surface.md). Expected: canonical equals the page itself; hosts all `cutler.com.ua`.
3. Start with `NEXT_PUBLIC_SITE_URL=https://example.test` and repeat: every address now uses that host.
4. Fetch `/robots.txt` and `/sitemap.xml`: content as in the contract; every sitemap path answers 200 locally; an incomplete barber is absent.
5. Fetch `/nope`, `/en/nope`, `/barbers/_none`: status 404, `noindex`, no canonical.
6. `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run test:e2e`.

## On the deployment (after the code is merged and deployed)

1. `curl -sI https://cutler-integration.vercel.app/robots.txt` and `/sitemap.xml` answer 200 and name `cutler.com.ua`.
2. A page there names the `cutler.com.ua` address as canonical.
3. If a non-production deployment exists, `curl -sI` it and look for `x-robots-tag: noindex` (D6).

## After the domain is connected (owner-approved steps in docs/domain-launch.md)

1. `https://cutler.com.ua/` and `/en` answer 200 over a secure connection; `https://www.cutler.com.ua/` redirects permanently to `https://cutler.com.ua/`.
2. Mail test before and after the DNS change: send a message to and from the company address.
3. Search Console: sitemap submitted and read successfully; the inspected home page shows the canonical and alternates.
4. After 14 and 30 days: SC-004 and SC-005 of the spec.
