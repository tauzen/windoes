---
opened: 2026-12-19
landed: 2026-12-21
---

# F085 · Window templates carry only what the window manager reads

## Outcome

A window template holds only the fields the window manager reads, and each window's default size and position is a rule in its own stylesheet. Today all eleven templates carry a dead migration flag and unread fields, and ten pass fixed geometry as an inline style string, which the styleguide allows only for values computed at run time. Nothing a user sees changes.

## Scope

- Finding 2 in `spec/quality/2026-12-4.md` lists the flags, fields, attributes and style strings.
- Delete `useSharedWindowComponent`, its dataset write and the tests that only check it, `hasChrome`, `iframe: null`, `iframeSrc: null`, and the two unread `data-my-computer-*` attributes.
- Move each template's default geometry into its window's stylesheet and remove the template `style` option.
- Start at the template `style` handling in `windoes/window-manager/window-renderers.jsx`.
- Edit only the Touches list of finding 2. Other jobs own `fs-explorer.jsx`, `Taskbar.jsx`, the Start menu files, the docs and the other test files.

## Out of scope

- Run-time geometry writes: drag, size grip, maximise, iframe fit.
- Window sizes that differ from today's.

## Acceptance

- `grep -rnE "useSharedWindowComponent|windowComponent|hasChrome|iframe: null|cssText" windoes tests` finds nothing.
- At 800x600 each window opens at the same box as before; a probe saved in the job folder lists every window's box before and after.
- `tests/test-window-manager.js` (including maximise and restore) and `tests/test-paint-app.js` pass.
- The touch layout below 700 px opens windows as before.
