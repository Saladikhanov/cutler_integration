# UI plan: shop map and directions

**Status**: draft for review, 2026-12-02 | **Spec**: [spec.md](spec.md) | **Design**: [docs/design.md](../../docs/design.md) v3 (square, borderless, neon as a fill only) | **Extends**: [ui-plan-us5-contact.md](../001-cutler-website-mvp/ui-plan-us5-contact.md)

Adds a map and a directions action to the home page's contact section. It adds no visual rule; it uses the existing tokens, the existing `Button` classes and the existing external-link pattern.

**Change to the earlier contact plan**: that plan said "no embedded map: it would load a third party before consent and slow the page". This design answers both reasons: the map data and fonts come from the site's own files (no third party, no cookie), and the map code loads only when the section is about to be seen.

## Layout (revised 2026-12-02: quick facts first, the location beside the map)

Two groups in the area right of the heading. **Reach** comes first: the hours, the phone and the social links, the quick facts a walk-in looks for ("is it open?", "can I call?"). They are small, so on a phone they are visible without scrolling past a map. **Where** follows: the address with what a visitor does about it (Get directions, the owner's map link) directly beside the map. Both rows share one five-column grid, so the hours line up with the address column and the phone and icons line up with the map.

```text
Desktop (md and up)                                       Phone
─────────────────────────────────────────────────         ──────────────────
 CONTACTS   Mon–Sat  10:00 – 20:00    +380 97 649 49 09    Mon–Sat 10:00 – 20:00
            Sun      Closed           [ig] [fb]            Sun     Closed
                                                           +380 97 649 49 09
            Lamana St 18, Dnipro…   ┌─────────────────┐    [ig] [fb]
            [ Get directions  ▾ ]   │                 │
            [ Open in maps ]        │   map (24 rem)  │    Lamana St 18, …
                                    │        ■     [+]│    [ Get directions ▾ ]
                                    └─────────────────┘    [ Open in maps ]
                                    © OpenStreetMap …      ┌────────────────┐
                                                           │ map (20 rem)[+]│
                                                           └────────────────┘
                                                           © OpenStreetMap …
```

- The address, its two actions and the map are one unit: on desktop the actions are in the column to the left of the map (two fifths against three fifths); on phones the actions come first and the map follows.
- The map panel has a fixed height (20 rem on phones, 24 rem from `md`) and fills its columns, so its space is reserved. An aspect ratio together with a minimum height would force it wider than a phone.
- Without map coordinates inside the map data, the address column simply takes the whole row.
- The directions action is also in the header on every page, and phones have Call in the bottom bar, so neither depends on where the section sits.
- Chosen over putting the location group first (the first revision): the quick facts are small and are what most visitors want first, while the map is the bulky part.

### Social links as icons

- Each network (Instagram, Facebook, and TikTok or YouTube when the owner adds them; any other network gets a chain-link glyph) is a 44 px square tile: `surface` fill, a line glyph in `ink`, the fill and glyph swapping on hover and tap like the other secondary controls. Square, no border, nothing neon.
- The glyphs are decorative (`aria-hidden`); each link keeps its text name for screen readers, "Instagram (opens in a new tab)", with the network name marked `translate="no"` so browser translation cannot garble it. They open in a new tab and record `click_contact` with the network name only, as before.
- The phone stays a text link: a number is read and copied, and its digits are the information.

## The directions action

- **Button**: the primary button style (neon fill, dark text), the same size as other primary buttons, at least 44 px high. It is the `summary` of a native disclosure.
- **Open state**: the three choices appear directly below as full-width secondary buttons on phones, and as a row on desktop. Each is at least 44 px high. They are links, so a long press and "open in new tab" work.
- **Closed or open**, nothing depends on hover. Focus shows the dark outline; the neon is only a fill.
- **No-script**: the disclosure still opens and the links work.

## The header action (added 2026-12-02)

On every public page, in the header's right group, before the Book button:

```text
Desktop (md and up)                               Phone
──────────────────────────────────────────        ───────────────────────────────
 [wordmark]  Barbers   UA  ◐  [Directions] [Book]   [wordmark]        UA  ◐  [📍]
                              ┌───────────────┐                             ┌─────────┐
                              │ Google Maps   │                             │ Google… │
                              │ Apple Maps    │                             │ Apple…  │
                              │ Waze          │                             │ Waze    │
                              └───────────────┘                             └─────────┘
```

- **Trigger**: secondary button style (grey fill, dark text), so the neon Book button stays the one primary action of the header. From `md` it reads "Get directions" / "Прокласти маршрут". Below `md` it is a 44 px square icon button (a plain pin shape, decorative) whose accessible name is the same text. Book is hidden in the header on phones (the bottom bar carries it), so the icon never competes with it.
- **Dropdown**: opens under the header, aligned to the right edge on desktop (about 16 rem wide) and full width on phones; `bg-surface`, square, no border; the three links are full-width rows at least 44 px high; the group is labelled like the one in the section. It closes on Escape (focus returns to the trigger), on a tap outside, and after a choice.
- **Fit**: at 320 px the header holds the wordmark (80 px), the theme toggle (44 px) and the icon (44 px) with gaps; the language link appears from 360 px as today. Nothing wraps.
- **Copy**: reuses `Contact.directions.*`; no new text.
- **Only when there is a destination**; otherwise absent.

## The map panel

- **Panel**: `bg-surface`, square corners, no border, no shadow. Fallback content centred: a small label and the existing "Open in maps" link. No spinner and no skeleton shimmer (loading is quick and invisible; the panel does not move).
- **Map colours**: light theme: white ground, very light grey for blocks and water, `#222222` for roads and labels at low density. Dark theme: `#222222` ground, mid greys, white labels. Only what orients a visitor (main roads, street names near the shop, water, parks) is drawn; no icons, no points of interest, no shields.
- **Marker**: a neon-filled square (about 32 px) with the dark C, the favicon file. It is the only neon on the map, used as a fill with a dark mark, as the design rule requires.
- **Controls**: two square buttons (plus, minus) at the right, `bg-bg` with dark text in light and the reverse in dark, with visible focus. They replace the library's round default look through our own styling.
- **Gesture hint**: the library's overlay, with our text, shown only when a gesture is blocked (one finger on touch; scroll without the modifier on desktop). It uses the site's dark ground and white text in both themes.
- **Attribution**: one small line under the panel, in the `text-small text-muted` style, with two links. Always visible.

## Copy (proposed, for the owner to approve before launch; open question 3)

| Key | Ukrainian | English |
|---|---|---|
| Directions button | Прокласти маршрут | Get directions |
| Group label for the three choices | Відкрити маршрут у застосунку | Open directions in |
| App names | Google Maps · Apple Maps · Waze | the same (proper names) |
| Panel name (accessible name of the region) | Мапа: де знаходиться CUTLER | Map: where CUTLER is |
| Marker name | CUTLER | CUTLER |
| Zoom in / Zoom out | Збільшити / Зменшити | Zoom in / Zoom out |
| Touch hint | Щоб рухати мапу, використовуйте два пальці | Use two fingers to move the map |
| Desktop hint | Щоб змінити масштаб, утримуйте Ctrl і прокручуйте | Hold Ctrl and scroll to zoom the map |
| Desktop hint, Mac | Щоб змінити масштаб, утримуйте ⌘ і прокручуйте | Hold ⌘ and scroll to zoom the map |
| Data-saver button | Показати мапу | Show map |
| Attribution | © OpenStreetMap contributors | the same (a proper name, required by the data's licence) |
| Open in maps (existing) | already in the messages | already in the messages |

These are interface strings in the `next-intl` message files, not CMS content. Nothing in them is a business fact.

## Accessibility

- The map panel is a labelled region; the address stays as text outside it; the disclosure is a native control, announced as expandable.
- Zoom buttons have text names. The marker has a name.
- Tab goes through: directions button, (the three links when open), the open-in-maps link, the map, its two buttons, the attribution links, then onward. The map is never a trap.
- Contrast: marker (dark on neon), controls and hint meet WCAG 2.1 AA in both themes (checked by `scripts/check-contrast.mjs` once T098 of spec 001 exists, and by hand until then).
- Reduced motion: no animated movement started by the site.
- Touch targets: at least 44 px.

## Out of scope

Opening-hours-aware messaging, route drawing on the map, geolocation, several branches, a marker popup, street view.
