# Contract: what the site publishes

Addresses are shown for the default site address `https://cutler.com.ua`. All of it is in the HTML or responses delivered without scripts.

## Page head, example for the English privacy page

```text
<link rel="canonical" href="https://cutler.com.ua/en/privacy">
<link rel="alternate" hreflang="uk" href="https://cutler.com.ua/privacy">
<link rel="alternate" hreflang="en" href="https://cutler.com.ua/en/privacy">
<link rel="alternate" hreflang="x-default" href="https://cutler.com.ua/privacy">
```

The Ukrainian page has canonical `https://cutler.com.ua/privacy` and the same three alternates. Not-found pages and incomplete barber pages carry none of these and are `noindex`.

## GET /robots.txt

```text
User-Agent: *
Allow: /
Disallow: /api/

Sitemap: https://cutler.com.ua/sitemap.xml
```

## GET /sitemap.xml

One `<url>` per public page with `<loc>` the Ukrainian address and `xhtml:link` alternates for `uk` and `en`. No `lastmod`. The barbers page only when at least one barber exists; a barber's page only when that barber is complete.

## Rules

- No address in any of these mentions a host other than the site address.
- Unknown paths answer 404 with the not-found page and `noindex`.
- Non-production deployments send `noindex` (D6).
