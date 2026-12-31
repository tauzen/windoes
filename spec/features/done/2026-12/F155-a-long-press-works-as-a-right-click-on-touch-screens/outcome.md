# Outcome

On touch screens a still finger held half a second opens the right-click menu at the finger on the desktop, the taskbar and its buttons, and folder views, through one shared hook in shell/long-press.js; a moving finger opens no menu. Desktop icons have no right-click menu yet, so a long press there opens nothing. Open note: a second finger outside the owning surface does not cancel a pending long press. Requested in issue #322. Merged as PR #327 (`644fc1e`).
