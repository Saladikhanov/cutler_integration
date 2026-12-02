# Contract: Directions links and analytics

**Date**: 2026-12-02 | **Spec**: [../spec.md](../spec.md) (FR-001, FR-002, FR-003, FR-013) | **Research**: [../research.md](../research.md) D7, D8

## Input

A `destination` (see [../data-model.md](../data-model.md)): `{ kind: "coords", lat, lng }`, or `{ kind: "address", text }`, or none. With none, nothing is rendered.

## Output: exactly three links, in this order

Coordinates are written with up to 7 decimals and a plain dot; `LAT,LNG` below is `<lat>,<lng>`. Every value is URL-encoded.

| Order | App | `destination.kind = coords` | `destination.kind = address` |
|---|---|---|---|
| 1 | Google Maps | `https://www.google.com/maps/dir/?api=1&destination=LAT%2CLNG` | `https://www.google.com/maps/dir/?api=1&destination=<address>` |
| 2 | Apple Maps | `https://maps.apple.com/directions?destination=LAT%2CLNG` | `https://maps.apple.com/directions?destination=<address>` |
| 3 | Waze | `https://waze.com/ul?ll=LAT%2CLNG&navigate=yes` | `https://waze.com/ul?q=<address>&navigate=yes` |

Rules:

- No `origin` or `source` parameter is ever sent. Each app then starts from the visitor's own location.
- No travel mode is forced and no turn-by-turn flag is set.
- The address is the one in the visitor's language.
- Each link opens in a new tab with `rel="noopener noreferrer"`, and carries a visually hidden "(opens in a new tab)" note like the other external links in the contact section.
- The three links sit inside a native disclosure (`<details>`), so the choice works without scripts. The disclosure summary is the "Get directions" button.
- **Two placements, one list**: the location section (an inline disclosure) and the site header (a dropdown, text button from `md`, icon button below `md`). Both render the same server-built list of links, so the URLs are identical. The header dropdown closes on Escape (focus returns to its trigger), on a tap outside, and after a link is chosen; both disclosures open and close natively with scripts off. Neither is rendered when there is no destination.

## Analytics

| Event | When | Parameters |
|---|---|---|
| `click_contact` | a visitor activates one of the three links | `language`, `page_type`, `contact_method` = `maps_google`, `maps_apple` or `maps_waze` |

- Only after the visitor has accepted analytics (spec 001 FR-014). Nothing is sent before.
- The event does not say which placement was used (the parameter set is fixed); one activation sends one event.
- Opening the disclosure sends nothing.
- No coordinates, address or location is ever a parameter. The existing "Open in maps" link keeps `contact_method = maps`.
- This amends the `click_contact` row of `specs/001-cutler-website-mvp/contracts/analytics-events.md`; the amendment is part of the implementation slice.

## Acceptance checks

1. The builder returns exactly the URLs in the table for a coordinates input and for an address input, in order, with correct encoding (unit test, including a Ukrainian address).
2. With no destination, no markup and no link is produced.
3. No built URL contains `origin`, `source`, `travelmode` or `dir_action`.
4. With scripts disabled, the disclosure opens and each link is followable, in both placements.
5. The header placement shows on every public page when a destination exists, and on none when it does not.
6. In the header dropdown, Escape closes it and returns focus to the trigger; a click outside closes it; choosing a link closes it.
