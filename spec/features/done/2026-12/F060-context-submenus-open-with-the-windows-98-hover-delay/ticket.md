---
opened: 2026-12-08
landed: 2026-12-12
---

# F060 · Context submenus open with the Windows 98 hover delay

## Outcome

Cascading submenus in context menus, such as Explorer's Open With, open and close with the same 400 ms hover delay as the Start menu, and the keyboard opens and closes them with Right and Left. Today the Start menu waits 400 ms, while context submenus open and close at once on hover, and the Start menu states each submenu id twice by naming convention. Evidence: `spec/quality/2026-12-2.md`, findings 6 and 7.

## Scope

- One hover-delay rule shared by the Start menu and the context-menu submenu branch in `windoes/shell/PopupMenuItems.jsx`.
- One `submenu` shape across the Start menu config and the pop-up item lists.
- The Start menu arrow item and its panel take one id from one place.
- Starting seam: `MenuBranch` in `windoes/shell/PopupMenuItems.jsx`.

## Out of scope

- Start menu layout, icons and the 400 ms value.
- Merging the Start menu and pop-up item renderers.

## Acceptance

- In Explorer, hovering Open With opens its submenu after about 400 ms, and leaving it closes after the same delay.
- With Open With focused, Right opens its submenu and Left closes it.
- Programs and Games open by hover, click and Right arrow; `tests/test-start-menu.js` and `tests/test-html-file-open.js` pass.
