---
opened: 2026-12-27
landed: 2026-12-28
---

# F130 · Internet Explorer has the Windows 98 Links band

## Outcome

Internet Explorer shows the Links band that IE5 on Windows 98 has: a band at the right end of the address row, starting with the 98 band grip and the label "Links", with one flat button per link. When the links do not fit, a chevron at the band's end opens a menu of the rest. Clicking a link opens it in this Internet Explorer window. Today the band is missing. Gap 36 in `spec/quality/2026-12-5.md`.

## Scope

- A short `LINKS` list beside the favorites in `windoes/favorites.js`: sites that allow framing, chosen from or like the favorites (issue #246 rules: nothing opens a real browser tab).
- The Links band shares the address row: the address bar takes the room it needs, and the Links band takes the rest, as in IE5's default layout.
- Link buttons are flat text buttons with the 16 px IE page icon, raised on hover, as in 98.
- The chevron menu uses the shell's popup menu.
- Start at `<IeAddressBar />` in `windoes/ie-window.jsx`.
- Stay inside `ie-window.jsx`, `favorites.js`, `window.css`, `responsive.css`, `tests/test-band-grips.js` and a new browser test.

## Out of scope

- Dragging or resizing bands.
- Editing the Links list.
- Page Setup and Print (a separate ticket).

## Acceptance

- At 800x600 the IE window shows the Links band with the 98 grip and the "Links" label; `tests/test-band-grips.js` checks its grip.
- Clicking a link button opens that page in the IE frame; a new browser test checks it and fails on the old code.
- In a narrow IE window, the chevron appears and its menu lists the hidden links; choosing one opens it.
- Screens at 800x600, 568x320, 844x390 and 320x568: the address field stays usable, and the captures are in the job folder.
- `tests/test-ie-address-combo.js`, `tests/test-brand-box.js` and `tests/test-ie-pages.js` pass.
