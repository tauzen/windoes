---
opened: 2026-12-28
landed: 2026-12-29
---

# F134 · Every window opens wholly on screen above the taskbar

## Outcome

When any window opens, its whole frame, close button included, is on screen and above the taskbar, at every screen size. Today at the 800x600 reference Solitaire, Minecraft, VirtualBoks and ASCII Runner open with their close button off screen; Notepad, IE and Paint overflow at other sizes. This is the largest gap in the December review (`spec/quality/2026-12-6.md`, gap 25).

## Scope

- One placement rule: each window sets only its preferred left, top, width and height; one `.window` rule derives the box, capped to the work area (`100vw`, and `100vh` less `--taskbar-height`).
- Start at `windoes/styles/window.css` (the shared window box) and `notepad-explorer.css`, which repeat their own default boxes.
- The frame fit in `windoes/app-windows.jsx` writes the size variables, not uncapped inline sizes.
- The touch layout overrides the variables once, in `responsive.css`.

## Out of scope

- Remembering window positions.
- Drag, the size grip and maximise; they keep their inline styles.

## Acceptance

- At 320x568, 568x320, 700x500, 760x500, 800x600, 844x390 and 919x600, every shell window and embedded app opens with no part past the right edge or under the taskbar; a browser test checks it and fails on the old code.
- `grep -n "100vw - 100px\|100vh - 60px" windoes/styles` finds nothing.
- `test-ie-links-band`, `test-size-grip`, `test-titlebar-double-click`, `test-window-manager` and `test-popup-menus` still pass.

Detail and evidence: `spec/quality/2026-12-6.md`.
