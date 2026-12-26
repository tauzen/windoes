---
opened: 2026-12-27
landed: 2026-12-26
---

# F127 · The shell's Windows 98 controls are styled in one controls sheet

## Outcome

The shell's Windows 98 controls (radio button, check box, group box, tab control, list box, drop-down list, combo, spin field, slider, tooltip and greyed text) are styled in one controls sheet, and each dialog sheet holds only its own dialog. Users see no change. Today these rules are spread over `dialogs.css`, `window.css` and `taskbar.css`, and the disabled combo has two rules in different places; the next control work (one drop list, and the scheme's disabled, tooltip and menu text colours) needs one home. Finding 4 in `spec/quality/2026-12-5.md`.

## Scope

- A new `windoes/styles/controls.css`, imported after `window.css` in `windoes/styles.css`, takes the control rules finding 4 lists, unchanged.
- The two disabled-combo rules become one.
- The comment in `RadioButton.jsx` names the new sheet.
- Start at the radio rules inside the Shut Down section of `windoes/styles/dialogs.css`.
- Stay inside `styles.css`, `dialogs.css`, `window.css`, `taskbar.css`, `RadioButton.jsx` and the new sheet.

## Out of scope

- Changing any control's look.
- One drop list for the address bar and AutoComplete (finding 5b).

## Acceptance

- `git grep -nE "^\.(tab|list-box|drop-down|radio|check-box|group-box|spin|slider|tooltip|combo)" windoes/styles/dialogs.css windoes/styles/window.css windoes/styles/taskbar.css` finds nothing.
- 1x captures at 800x600 in Windows Standard and High Contrast Black are byte-identical before and after for: Shut Down, the Run dialog, each Display Properties tab, the Pattern dialog, the IE and Explorer address bars with the list open, a tooltip, and the file dialog.
- `tests/test-colour-schemes.js`, `tests/test-display-properties.js`, `tests/test-tooltips.js`, `tests/test-shutdown-dialog.js` and `tests/test-dialog-fits-screen.js` pass.
