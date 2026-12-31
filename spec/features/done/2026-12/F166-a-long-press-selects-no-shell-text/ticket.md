---
opened: 2026-12-31
landed: 2026-12-31
---

# F166 · A long press selects no shell text

## Outcome

On a phone, a long press opens the right-click menu and nothing else: no word is selected, and the phone's Copy, Look Up and Translate bar does not appear. Today on iPhone Safari, a long press on the desktop opens the menu and also selects the word under the finger in it ("Arrange"). Windows 98 shell text cannot be selected; text in fields can. Reported in issue #337.

## Scope

- One shell rule: the shell's chrome (desktop, icons, taskbar, Start menu, pop-up menus, window title bars, menu bars, toolbars, status bars, dialogs) is not selectable and shows no touch callout, with the `-webkit-` prefixes Safari needs. Start at the `body` rule in `windoes/styles/base.css`.
- Text fields, the Notepad text area and anything editable stay selectable.
- The per-surface copies (the folder view rule in `notepad-explorer.css`, the icon rule in `desktop.css`) go, since the shell rule covers them.

## Out of scope

- Text inside embedded app frames and pages in Internet Explorer.
- The long-press timing or which menu opens.

## Acceptance

- The desktop menu items, a desktop icon label, a taskbar button, a window caption and a message box text have computed `user-select: none`.
- Run's Open field, IE's address field and the Notepad text area have computed `user-select` other than `none`, and text typed in them can be selected with Shift+Home.
- With touch input at 320x568, a long press on the desktop opens the menu and `window.getSelection().toString()` is empty afterwards.
- A browser test checks these and fails on the old code for the chrome cases.
