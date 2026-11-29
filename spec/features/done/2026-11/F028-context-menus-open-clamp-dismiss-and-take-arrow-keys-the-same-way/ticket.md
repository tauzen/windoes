---
opened: 2026-11-29
landed: 2026-11-29
---

# F028 · Context menus open, clamp, dismiss and take arrow keys the same way

## Outcome

The desktop, Explorer, taskbar and Notepad File menus all stay on screen, close on an outside click, and move with the arrow keys, Home and End. The focused item shows the navy bar. Today the menus behave in four different ways. Only the taskbar menu stays on screen, and only the Start and taskbar menus take arrow keys.

## Scope

- One popup-menu hook for open, clamp, dismiss and keyboard, used by the four menus.
- One submenu arrow and one separator rule. The item highlights on focus as well as on hover.
- Evidence: `spec/quality/2026-11.md`, finding 10. Starting seam: the taskbar window menu in `windoes/shell/Taskbar.jsx`, which has the most complete behaviour today.

## Out of scope

- Start menu cascade timing.
- Moving menu state into the store.

## Acceptance

- Each of the four menus, opened near the bottom-right corner, stays fully on screen.
- In each menu, Down, Up, Home and End move a visible navy highlight, and Escape closes the menu.
- A click outside each menu, including over an embedded app, closes it.
- Context-menu submenu arrows match the Start menu's drawn arrow.
