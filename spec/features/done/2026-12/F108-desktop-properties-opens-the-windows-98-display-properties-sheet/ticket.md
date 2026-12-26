---
opened: 2026-12-25
landed: 2026-12-26
---

# F108 · Desktop Properties opens the Windows 98 Display Properties sheet

## Outcome

Right-click the desktop and choose Properties: the Windows 98 Display Properties sheet opens, with its six tabs (Background, Screen Saver, Appearance, Effects, Web, Settings) and the monitor preview that shows the current desktop. Today a message box opens. This sheet is the frame for the working Background and Appearance tabs that follow; in this change every tab is drawn as in 98 and its controls do nothing yet. Gap 28 in `spec/quality/2026-12-4.md`.

## Scope

- A Windows 98 tab control (tab strip and page) in `windoes/shell/`, usable by any later property sheet, with click and Ctrl+Tab / Ctrl+Shift+Tab to switch tabs.
- The Display Properties sheet: the six tabs, OK, Cancel and a greyed Apply, at the 98 size; opened and closed through store state like the other shell dialogs.
- Our own monitor art for the preview (1x, with a 4x preview on an orphan `previews/display-monitor` branch for the PR); the preview shows the desktop colour.
- Each tab page laid out as in 98 with its controls disabled.
- Start at the Properties entry in `windoes/shell/DesktopContextMenu.jsx`.

## Out of scope

- Working wallpaper, pattern or scheme choices.
- Other property sheets.

## Acceptance

- Desktop right-click > Properties opens the sheet with Background selected; no message box opens.
- Clicking each tab, and Ctrl+Tab, shows that tab's page, with the selected tab raised over the page edge as in 98.
- OK, Cancel, Escape and the close button close the sheet.
- The monitor preview shows the current desktop colour.
- A new browser test checks the opening, the tab switching and the closing, and fails on the old code.
- 1x and 4x captures of each tab are in the job folder.
