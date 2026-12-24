---
opened: 2026-12-23
landed: 2026-12-24
---

# F102 · Every Internet Explorer and Explorer band has the Windows 98 grip, and shared chrome lives in one sheet

## Outcome

In Internet Explorer and Explorer, every toolbar band, the menu bar included, starts with the same raised grip as the taskbar bands, as in Windows 98. Today the toolbar and address bands draw a different striped grip and the menu bar has none. The rules every window shares (view, status bar, address row) move out of the Internet Explorer stylesheet into the shared window sheet, and hand-drawn two-colour edges use the shared edge rules, so a later change to window chrome edits one place.

## Scope

- Finding 4 in `spec/quality/2026-12-4.md` lists the rules, grips and edges.
- One grip rule for taskbar and window bands; the IE and Explorer menu bar gets a band grip, Notepad's does not.
- Move `.address-row`, `.view`, the bare `iframe` rule and `.status*` from `windows-ie.css` to `window.css` unchanged.
- An etched-line edge and a band edge join the `--edge-*` rules in `base.css`; the listed `border-top`/`border-bottom` pairs use them.
- Start at `.toolbar-grip` in `windoes/styles/window.css`.
- Stay inside `base.css`, `window.css`, `windows-ie.css`, `taskbar.css`, `menus.css`, `responsive.css`, `WindowMenuBar.jsx`, `tests/test-taskbar-menu.js`, `tests/test-size-grip.js`, `tests/test-touch-layout-text.js` and a new test. Do not edit `window-renderers.jsx`, `app-windows.jsx`, `ie-window.jsx`, `utility-windows.jsx`, the reducer or their tests; another job owns them.

## Out of scope

- Band dragging, and the brand box.
- Notepad's menu bar.

## Acceptance

- `grep -nE "^\.(view|status|address-row)|^iframe" windoes/styles/windows-ie.css` finds nothing.
- `grep -nE "border-(top|bottom): 1px solid var\(--button-(shadow|hilight|light)\)" windoes/styles` finds nothing.
- 1x captures of the IE and Explorer bands show the taskbar's grip on the menu, toolbar and address bands; Notepad's menu bar has none.
- Captures of the Notepad, Paint and Recycle Bin windows and the taskbar are unchanged, or each difference is named with its cause.
- A browser test checks the grips and fails on the old code.
