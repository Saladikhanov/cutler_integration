# Feature Specification: Production domain setup (cutler.com.ua)

**Feature Branch**: to be created from `main` before implementation (no branch yet)

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "The owner bought cutler.com.ua. The site is already deployed on Vercel at https://cutler-integration.vercel.app (uk at /, en at /en). Make the site ready to run on cutler.com.ua: a single configurable site address, canonical and uk/en hreflang (plus x-default) on every public page, sitemap and crawler rules, and the related checks. Record the manual, owner-approved steps as a deployment checklist. Do not invent registrar details or DNS values: record them as open questions."

This feature closes a gap in spec `001-cutler-website-mvp`: FR-011 (canonical and language-alternate links on every page) and FR-012 (a sitemap of canonical, indexable pages; crawler rules that do not block published pages) are specified there, but the site address they depend on is not used by any page today, and no sitemap or crawler rules are published. It also gives the manual launch steps T107, T110 and T113 of that spec a single checklist for the domain. Where this spec and 001 differ on the site address, this spec wins; everything else in 001 stands.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Search engines see one address per page and its other-language twin (Priority: P1)

A search engine crawling the site, and a visitor arriving from search, must land on the page in their own language at the one official address. Every public page declares its own address as canonical and lists its equivalent in the other language, plus a default for visitors whose language is neither. Nothing points at a temporary address.

**Why this priority**: Without it the two languages compete with each other in search and the temporary Vercel address can be indexed instead of `cutler.com.ua`. It is the core of the feature and works on the current deployment before the domain is connected.

**Independent Test**: Request each public page in both languages, read the delivered HTML (no scripts), and check the canonical link, the language-alternate links and the default alternate. Repeat with the site address changed, and confirm every address follows it.

**Acceptance Scenarios**:

1. **Given** any public page in Ukrainian, **When** its HTML is read without running scripts, **Then** it names its own full address (on the configured site address) as canonical, links to the same page in English, links to itself as Ukrainian, and names the Ukrainian page as the default.
2. **Given** any public page in English, **When** its HTML is read, **Then** it names its own English address as canonical and carries the same set of alternates.
3. **Given** the site address is set to `https://cutler.com.ua`, **When** any page is read, **Then** no canonical, alternate, sitemap or crawler-rules address mentions `vercel.app` or any other host.
4. **Given** the site address is not set, **When** the site is built, **Then** the addresses fall back to `https://cutler.com.ua`, so a forgotten setting never produces a localhost or temporary address in production.
5. **Given** a barber page that is excluded from search because its content is incomplete (001 FR-026), **When** it is read, **Then** it is not indexable, as today, and it is not listed in the sitemap.
6. **Given** a page that does not exist, **When** it is requested, **Then** it returns the not-found page and carries no canonical or alternates pointing to a real page.

---

### User Story 2 - Crawlers find a sitemap and are not blocked (Priority: P2)

A crawler asking for the site's crawler rules receives rules that allow all published pages and point to the sitemap. The sitemap lists every canonical, indexable page once, with its other-language equivalent, and is ready to submit in Search Console.

**Why this priority**: It speeds up and cleans indexing, but pages are already discoverable by links, so it follows the canonical work.

**Independent Test**: Fetch the crawler rules and the sitemap from the running site, check what they list and that every listed address answers successfully in the right language.

**Acceptance Scenarios**:

1. **Given** the published site, **When** the crawler rules are requested, **Then** they allow all pages except the internal service endpoints (such as the CMS publish webhook), and give the full address of the sitemap.
2. **Given** the published site, **When** the sitemap is requested, **Then** it lists the home page, the privacy page, and, only when at least one barber exists, the barbers page, and each complete barber's page, each with its Ukrainian and English addresses.
3. **Given** the owner publishes or unpublishes a barber in the CMS, **When** the site refreshes its content, **Then** the sitemap reflects the change without a new release.
4. **Given** every address in the sitemap, **When** it is requested, **Then** it answers successfully in the language its address implies.

---

### User Story 3 - The owner and developer can take the domain live without guessing (Priority: P2)

The owner has bought `cutler.com.ua`. A written, ordered checklist says what to do in Vercel, at the registrar, in the CMS, and in Google's tools, who does each step, which ones need the owner's approval, and how to check each one worked. Values that are not yet known (registrar, DNS records, registrant) are listed as open questions, never filled in.

**Why this priority**: The code work alone does not put the site on the domain. Manual steps in business-owned accounts are the part most likely to be forgotten or done in the wrong order, and CLAUDE.md requires the owner's approval for them. It is independent of the code stories.

**Independent Test**: Hand the checklist to someone who has not seen the project and ask them which steps they can do themselves, which need the owner, and what the site should show after each; they should answer without asking questions about the order or the owner's role.

**Acceptance Scenarios**:

1. **Given** the checklist, **When** it is read, **Then** it covers: adding the bare domain and the `www` address to the Vercel project with `www` redirecting to the bare domain; the DNS records at the registrar as shown by Vercel at that moment; setting the site address in the production environment; adding the domain to the CMS's allowed origins and pointing the publish webhook at the new address; adding and verifying the property in Search Console and submitting the sitemap; adding the domain to the analytics property's data stream; updating the website address on the Business Profile; and confirming who is the registered owner of the domain.
2. **Given** each step, **When** it is read, **Then** it names who does it (owner or developer), whether the owner's approval is needed, and how to verify it.
3. **Given** a value the checklist cannot know (registrar, registrant, DNS records, the owner's decision on the old address), **When** it is read, **Then** it is an open question with an owner, not a made-up value.
4. **Given** the steps that depend on each other, **When** the checklist is followed in order, **Then** the site never serves search engines addresses that do not yet answer (the site address is switched only after the domain answers over a secure connection).
5. **Given** the domain is live, **When** the old `cutler-integration.vercel.app` address is opened, **Then** it keeps working (no redirect, owner decision 2026-12-03) and its pages name the `cutler.com.ua` pages as canonical, so search engines treat the domain as the official address.
6. **Given** the company email already runs on `cutler.com.ua`, **When** the checklist's DNS steps are followed, **Then** only the website records are added at the registrar; the domain's nameservers and its mail records are not changed, and mail is tested before and after.

---

### Edge Cases

- A visitor or crawler opens `www.cutler.com.ua`: it redirects permanently to `cutler.com.ua` with the same path, so there is one host.
- A visitor opens the English page from the domain: the `/en` address works with the same rules; the Ukrainian pages stay unprefixed.
- The site address is given with a trailing slash, without the scheme, or with surrounding spaces: the addresses produced are still well formed, without double slashes.
- Preview and branch deployments (owner decision 2026-12-03): they must be blocked from indexing and must not be listed in any sitemap or claim to be canonical.
- A page that does not exist: it answers with the existing not-found page and a real "not found" status (not a 200), is not indexable and carries no canonical.
- The CMS has no barbers yet, or only incomplete ones: the sitemap lists no barber entries and no barbers page, matching the navigation (001 FR-026).
- The CMS is unreachable while the sitemap is built or refreshed: the sitemap still lists the fixed pages and omits barbers rather than failing the whole site.
- The date a page last changed is unknown: the sitemap omits it rather than inventing one.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST have exactly one configured site address, with the production value `https://cutler.com.ua` as the default when none is configured, and every full address the site publishes (canonical, alternates, sitemap entries, crawler-rules sitemap link, and the base for relative sharing-preview addresses) MUST derive from it.
- **FR-002**: Every public page, in both languages, MUST declare a canonical address equal to its own full address in its own language.
- **FR-003**: Every public page MUST list its equivalent in each language (`uk`, `en`) and a default alternate that is the Ukrainian page, all as full addresses, in the HTML delivered on first load without scripts (constitution VII).
- **FR-004**: The site MUST publish crawler rules that allow all published pages, exclude the internal service endpoints, and give the full address of the sitemap.
- **FR-005**: The site MUST publish a sitemap listing only canonical, indexable pages: the home page, the privacy page, and, only when at least one barber exists (the barbers page is shown then, as in 001 FR-026), the barbers page, and each complete barber's page. Each entry MUST carry both language addresses. Barber pages that are excluded from search (001 FR-026) MUST NOT be listed.
- **FR-006**: The sitemap MUST follow content changes made in the CMS without a new release (001 constitution rule on on-demand refresh).
- **FR-007**: A missing or unreadable CMS MUST NOT make the sitemap or the pages' metadata fail; barbers are omitted instead.
- **FR-008**: Unknown addresses MUST answer with the existing not-found page and a not-found status, MUST NOT be indexable, and MUST NOT carry a canonical or alternates that point to a real page. No new page is created.
- **FR-008a**: Preview and branch deployments MUST be blocked from indexing. The production deployment on the `vercel.app` address is not blocked; its pages point to the domain as canonical.
- **FR-009**: The site address MUST be documented by name and description in the environment example file, with a statement of its default and when to override it; no real value is committed.
- **FR-010**: A deployment checklist MUST be added to `docs/` covering the manual steps listed in User Story 3, in a safe order, with who does each, whether the owner's approval is needed, and how to verify it. Steps in business-owned accounts MUST be marked as needing the owner's approval (CLAUDE.md).
- **FR-010a**: The checklist MUST say that the DNS change adds only the website records at the registrar and MUST NOT change the domain's nameservers or its mail records, because the company email is registered on the domain; it MUST include sending and receiving a test email before and after the change.
- **FR-011**: The checklist and spec MUST NOT contain registrar names, registrant details, DNS values or Vercel project secrets that were not provided; unknowns MUST be recorded in Open Questions.
- **FR-012**: Automated checks MUST cover: the site address default and normalization; the canonical and alternate set for each public page in each language; the sitemap and crawler rules contents; and that no published address mentions a host other than the configured site address.
- **FR-013**: Both languages MUST be complete before this feature is done: canonical and alternates are present in both (CLAUDE.md rule). No new visible text is expected; if any is added it MUST be in both message files.
- **FR-014**: Adding the domain MUST NOT change what visitors see, how booking works, or analytics behaviour. No new dependency or service is introduced.

### Key Entities *(include if feature involves data)*

- **Site address**: the one official origin of the site (default `https://cutler.com.ua`); the source of every full address the site publishes.
- **Public page**: the home page, privacy page, barbers page and each complete barber's page, each existing in Ukrainian (unprefixed) and English (`/en`).
- **Page address set**: for one page, its canonical address, its Ukrainian and English addresses, and its default alternate.
- **Deployment checklist step**: an action with an owner of the action, an approval flag, an order, and a verification.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of public pages, in both languages, carry a canonical address and the full alternate set in the HTML delivered without scripts, checked by an automated test over all page types.
- **SC-002**: 0 addresses containing a host other than `cutler.com.ua` appear in canonical links, alternates, the sitemap or the crawler rules when the site is built for production.
- **SC-003**: 100% of the addresses listed in the sitemap answer successfully, and 0 excluded barber pages appear in it.
- **SC-004**: After the site address is switched, Search Console reports the sitemap as read successfully, and within 14 days it reports no "duplicate page without canonical" or alternate-language errors for the site.
- **SC-005**: After launch, searching `site:cutler.com.ua` shows both languages' home pages, and `cutler-integration.vercel.app` pages are not shown in results (or redirect, per the owner's decision), checked 30 days after the domain goes live.
- **SC-006**: Someone who has not seen the project can follow the checklist to bring the domain live, and says who does each step and what to check after it, with no step where they must ask what the order is.

## Decisions (owner, 2026-12-03)

- The domain was bought at https://nic.ua/en.
- No DNS or hosting settings have been made yet.
- `cutler-integration.vercel.app` is not redirected; it stays reachable and points to the domain as canonical.
- Preview deployments are blocked from indexing.
- The company email is a plain Gmail address, not a mailbox hosted on `cutler.com.ua`, so no mail service depends on the domain's records. The checklist still keeps the nameservers and any existing mail records untouched and tests mail before and after, because "registered on the domain" was first said and the DNS panel has not been looked at yet.
- The developer can log in to the nic.ua account and make the DNS changes.
- The bare domain `cutler.com.ua` is the canonical host; `www` redirects to it (confirmed).
- No new 404 page: the existing one stays (FR-008).

## Open Questions

None block the work. Both questions that were open are resolved:

1. **Registrant**: resolved 2026-12-03. The nic.ua account the domain is in is the owner's; the developer logs in to it with his agreement.
2. **DNS records**: resolved 2026-12-03. Vercel showed the records for the bare domain and for `www` and they were added at nic.ua. The values stay in Vercel and nic.ua, not in this repository ([docs/domain-launch.md](../../docs/domain-launch.md)).

Still to check on the deployment, not a question: whether Vercel sends `noindex` for non-production deployments (tasks T020).

## Assumptions

- The bare domain `cutler.com.ua` (no `www`) is the canonical host and `www.cutler.com.ua` redirects permanently to it (owner confirmed 2026-12-03).
- Ukrainian stays unprefixed at `/` and English at `/en`, as today; this feature does not change the language routing.
- The public pages are exactly the home, privacy, barbers (when at least one barber exists) and barber pages; no new pages are added. The not-found page and the internal endpoints are not public pages.
- The Vercel project already exists and is deployed from the developer's Pro team at `https://cutler-integration.vercel.app` (given by the developer on 2026-12-03); moving it to the owner's team stays in 001 T113 and is not done here.
- The environment variable `NEXT_PUBLIC_SITE_URL` already named in `.env.example` and the 001 plan is the single setting; it is public by nature and not a secret.
- The domain is registered at nic.ua; whether it can host the DNS records Vercel needs, and whether the website records can be added without touching the mail records, is checked in the checklist, not assumed.
- Domain, DNS, Vercel, Search Console, analytics and Business Profile changes are made by the owner or with his approval (CLAUDE.md); this feature only prepares the site and the checklist and does not make those changes.
- Structured business data (LocalBusiness markup) and sharing-preview images are covered by 001 and are not changed here, except that their addresses follow the site address.
- A custom-domain certificate is issued by the hosting provider; the checklist only verifies it.
