# Feature Specification: Legal footer and policy pages

**Branch**: to be created from main | **Status**: Draft, awaiting review | **Date**: 2026-12-02

## Why
The footer has the logo, a Barbers link, Cookie settings and the language switcher. It has no privacy policy, no business identity,
no contacts and no copyright line. The site uses GA4 after consent and passes the page URL to EasyWeek, so a privacy and cookie
policy is needed (Ukrainian personal data law; GDPR for EU visitors). This is not legal advice: the owner or a lawyer reviews the final texts.

## Decisions (user, 2026-12-02)
- Scope: full legal footer plus a privacy page.
- The business is a **TOV** (company).
- Copyright line: "© {year} CUTLER. All rights reserved." (year from build date).
- "®" / "registered trademark" only when the owner confirms registration and supplies the certificate number (optional CMS field).
- Terms and conditions: not legally required (no sales, payments, accounts or user content). Add one short **Terms of use** page: content
  protection, a click on Book is not a reservation until EasyWeek confirms, EasyWeek/maps are third-party services, prices and hours may change, limited liability.

## Requirements
- FR-1 Footer shows, each only when the owner has entered it (CMS, uk+en where translatable): legal name, EDRPOU, registered address, email,
  plus the existing phone, address and social links.
- FR-2 Footer links: Privacy policy, Terms of use, Cookie settings (existing), Barbers (existing), language switcher.
- FR-3 Pages `/privacy` and `/terms` (`/en/privacy`, `/en/terms`), complete in both locales, with localized metadata, canonical and hreflang, in the sitemap.
- FR-4 Privacy policy covers: who the controller is (the TOV), what is collected (GA4 events only after consent, fixed parameter set, no PII; booking data is
  handled by EasyWeek, which receives the page URL), the storage used (localStorage consent key; no cookies before consent; no locale cookie), the self-hosted map
  (no third-party map service), processors (Vercel hosting, Sanity CMS, Google Analytics, EasyWeek), retention, visitor rights, how to withdraw consent, contact for requests, date of last update.
- FR-5 Legal copy lives in next-intl messages (UI copy); business facts live in CMS (`shopDetails` new fields: legalName, edrpou, legalAddress, email, trademarkCertificate).
- FR-6 © line always shown; trademark line only with a certificate number.
- FR-7 Accessible: landmarks, 44px targets, no hover-only state, reduced motion respected; sentence case.

## Open questions (owner)
1. Exact legal name, EDRPOU, registered address of the TOV, and whether all may be published.
2. Is CUTLER a registered trademark? Certificate number and register (UKRNOIVI or international)?
3. Contact email for privacy requests.
4. Does the owner use any other analytics, pixels or chat tools not in the repo?
5. Privacy policy and terms texts need review by a Ukrainian lawyer before launch.

## Out of scope
Cookie consent redesign, new analytics, accounts, payments, ТОВ-specific e-commerce seller disclosures (not selling online).
