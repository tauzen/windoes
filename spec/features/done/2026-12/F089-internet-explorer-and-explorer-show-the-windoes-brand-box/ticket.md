---
opened: 2026-12-21
landed: 2026-12-21
---

# F089 · Internet Explorer and Explorer show the Windoes brand box

## Outcome

Internet Explorer and the My Computer / Explorer window end their toolbar bands with a square brand box, as Windows 98 does. It shows our own Windoes flag, still while nothing loads, and animated while Internet Explorer loads a page. The owner chose the flag on 2026-12-19 and approves the art in the PR before it merges.

## Scope

- New pixel art in `windoes/icon-src/`: the flag in the brand box size Windows 98 uses for these windows, plus a few animation frames, drawn for Windoes in the style of the Start button flag (`start-flag.txt`). No traced or converted Microsoft art.
- The box sits at the right end of the toolbar bands, a sunken square on the button face, in both windows. Find the 98 size from the band height; measure, do not guess.
- Internet Explorer's loading state becomes store state in the `browser` slice: on while a page loads, off when it has loaded or Stop is pressed. The box animates only while it is on. Explorer's box never animates.
- Start at the toolbar band in `windoes/ie-window.jsx`.
- Stay inside `ie-window.jsx`, `my-computer-toolbar.jsx`, the toolbar rules in `window.css` and `windows-ie.css`, `app-state-reducer.mjs` and its unit test, the new icon sources and outputs, and a new `tests/test-brand-box.js`. Do not edit `responsive.css`, `dialogs.css`, `desktop.css`, `base.css`, `popup-menu.js`, `StartMenu.jsx`, `PopupMenuItems.jsx` or their tests; other jobs own them.

## Out of scope

- The Internet Explorer throbber in any other place, and the 98 Links band.
- Brand boxes in other windows.

## Acceptance

- A 1x capture of each window shows the box at the right of the bands, in palette and art colours only.
- In Internet Explorer, the box changes frames while a page loads and shows the still flag after it has loaded and after Stop.
- `tests/test-brand-box.js` checks both windows and the loading animation, and fails on the old code.
- The touch layout below 700 px keeps both toolbars usable.
- The icon build check passes.
- The PR shows the new art at 1x and at 4x for the owner's approval.

## Notes

- Outside path: the remote branch `previews/f089-brand-box` holds the art previews linked from the PR. Delete it when this ticket closes.
