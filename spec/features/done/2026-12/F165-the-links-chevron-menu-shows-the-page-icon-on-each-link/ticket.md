---
opened: 2026-12-31
landed: 2026-12-31
---

# F165 · The Links chevron menu shows the page icon on each link

## Outcome

In Internet Explorer, the menu that the Links band's » button opens shows the page icon before each link, as the band itself does and as Internet Explorer 5 does. Today it lists bare names.

## Scope

- Start at `windoes/shell/PopupMenuItems.jsx`: items take an optional icon, drawn by the rule that draws Start submenu icons in `windoes/styles/menus.css`.
- The chevron menu in `windoes/ie-window.jsx` gives each link the page icon.

## Out of scope

- Icons in other pop-up menus.

## Acceptance

- At 800x600 with IE narrow enough that links go to the » menu, each line of that menu shows the page icon; a capture in the job folder shows it.
- `tests/test-ie-links-band.js` checks the icon and fails on the old code.
- `tests/test-popup-menus.js` passes.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 34.
