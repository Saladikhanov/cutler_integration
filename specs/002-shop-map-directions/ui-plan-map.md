# UI plan: shop map and directions

**Status**: draft for review, 2026-12-02 | **Spec**: [spec.md](spec.md) | **Design**: [docs/design.md](../../docs/design.md) v3 (square, borderless, neon as a fill only) | **Extends**: [ui-plan-us5-contact.md](../001-cutler-website-mvp/ui-plan-us5-contact.md)

Adds a map and a directions action to the home page's contact section. It adds no visual rule; it uses the existing tokens, the existing `Button` classes and the existing external-link pattern.

**Change to the earlier contact plan**: that plan said "no embedded map: it would load a third party before consent and slow the page". This design answers both reasons: the map data and fonts come from the site's own files (no third party, no cookie), and the map code loads only when the section is about to be seen.

## Layout

```text
Desktop (md and up)
────────────────────────────────────────────────────────────────────
 КОНТАКТИ    Ламана 18, Дніпро, 49000, Україна     Пн–Сб  10:00 – 20:00
             [ Прокласти маршрут  ▾ ]              Нд     зачинено
               Google Maps · Apple Maps · Waze     +380 … · Instagram
             Відкрити на карті ↗
             ┌────────────────────────────────────────────────────┐
             │                                                    │
             │                 map (16 : 9, min 20rem)         [+]│
             │                       ■                         [−]│
             │                                                    │
             └────────────────────────────────────────────────────┘
             © OpenStreetMap contributors · Protomaps

Phone
──────────────────
 КОНТАКТИ
 Ламана 18, ...
 [ Прокласти маршрут ▾ ]
   Google Maps
   Apple Maps
   Waze
 Відкрити на карті ↗
 ┌────────────────┐
 │  map (4 : 3)   │
 │      ■      [+]│
 │             [−]│
 └────────────────┘
 © OpenStreetMap …
 Пн–Сб   10:00 – 20:00
 ...
```

- The map follows the address and the directions action, then the hours and contacts. On phones the order is address, directions, map, then the rest, so the action is reached before the map, and a visitor scrolling past never has to cross it to read the hours.
- The map box spans the details area (the two columns beside the heading) on desktop, full width on phones. Its aspect ratio is fixed (4:3 on phones, 16:9 from `md`), with a minimum height, so the space is reserved.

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
| Panel name (accessible name of the region) | Карта: де знаходиться CUTLER | Map: where CUTLER is |
| Marker name | CUTLER | CUTLER |
| Zoom in / Zoom out | Збільшити / Зменшити | Zoom in / Zoom out |
| Touch hint | Щоб рухати карту, використовуйте два пальці | Use two fingers to move the map |
| Desktop hint | Щоб змінити масштаб, утримуйте Ctrl і прокручуйте | Hold Ctrl and scroll to zoom the map |
| Desktop hint, Mac | Щоб змінити масштаб, утримуйте ⌘ і прокручуйте | Hold ⌘ and scroll to zoom the map |
| Data-saver button | Показати карту | Show map |
| Attribution | © OpenStreetMap contributors · Protomaps | the same (proper names) |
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
