---
opened: 2026-11-29
landed: 2026-11-29
---

# F025 · The taskbar height is stated once

## Outcome

The Start menu and its submenus sit exactly on top of the taskbar in both the desktop and the touch layout. Today five places state the taskbar height, with three different values: 28, 30 and 44 px. On the touch layout a clamped submenu can overlap the taskbar (unverified).

## Scope

- `--taskbar-height` in CSS is the one source. `.start-menu` uses it in both layouts.
- The submenu clamp in `windoes/shell/StartMenu.jsx` reads the taskbar's rendered height. `TASKBAR_HEIGHT_PX` is deleted, and the comment on `TASKBAR_DRAG_RESERVE_PX` is corrected.
- Evidence: `spec/quality/2026-11.md`, finding 3.

## Out of scope

- Changing the taskbar height itself.
- Start menu timing or layout.

## Acceptance

- At 800x600 and below 700 px wide, the Start menu's bottom edge meets the taskbar's top edge with no gap or overlap.
- At both sizes, a clamped Games submenu stays above the taskbar.
- A grep for `30px` and `44px` in menu rules finds nothing, and `TASKBAR_HEIGHT_PX` finds nothing.
