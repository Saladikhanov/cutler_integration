# UI plan: reviews section

Direction: "the sign, up close" (`docs/design.md`). Built with `frontend-design`, audited afterward with `web-design-guidelines` and `vercel-react-best-practices`.

- **Placement**: after the barbers section, before contact; same `beat` rhythm and the 1/3 + 2/3 grid as the barbers: title and the summary on the left, the row on the right (stacked on phones).
- **Summary** (left, under the title): the rating as a very large figure ("5,0" in uk, "5.0" in en) and a small line "{count} відгуків клієнтів CUTLER" / "{count} customer reviews". Stars drawn as square marks in ink, never the accent as text.
- **Cards**: flat surface fill like the barber cards, no borders or rounded corners. Quote text in body size, first name and month and year small and quiet below. Card width: 85% of the row on phones, half on `sm`, a third on `lg`; the counter reads up to "10 / 10"; equal height with the text clamped to six lines (the full text stays in the HTML; a longer review is cut by CSS only).
- **Controls** (under the row): previous, counter "2 / 5", next, and pause/play, all 44px; shown on touch too (unlike barbers, where arrows show on fine pointers), so no state depends on hover.
- **Motion**: the row advances one card every 6 s with a smooth scroll; reduced motion removes auto-advance and smooth scroll.
- **Off or empty**: with `showOnSite` off, or fewer than 3 visible excerpts, nothing is rendered, no heading.
- **Copy** (messages `Reviews`): title "Відгуки" / "Reviews"; summary line; labels for previous, next, pause, play and the counter; anonymous cards show no name.
