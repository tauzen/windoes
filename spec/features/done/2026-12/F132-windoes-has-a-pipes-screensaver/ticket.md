---
opened: 2026-12-28
landed: 2026-12-28
---

# F132 · Windoes has a Pipes screensaver

## Outcome

The Screen Saver tab of Display Properties offers a Pipes screensaver, asked for in GitHub issue #296. Pipes grow across a black screen in straight runs and right-angle turns, each a shaded tube in one bright colour, with ball joints at the bends; when the screen fills, it clears and starts again, as the Windows 98 pipes screensaver does. The pipes are our own drawing code, not a copy of Microsoft's, and the name is "Pipes", not Microsoft's product name.

## Scope

- The Screen Saver list offers (None) and Pipes. Wait (minutes) and Preview work; Settings stays greyed.
- Apply or OK saves the choice and the wait time with the desktop settings in local storage.
- After the chosen number of minutes with no mouse or key input, the screensaver covers the whole screen. Any mouse move, click or key ends it and returns the desktop as it was.
- Preview shows it full screen at once; the monitor preview on the tab shows it small while Pipes is selected.
- Drawing is deterministic Canvas 2D, crisp at 1x and the same in every browser; no WebGL.
- Start at `ScreenSaverPage` in `windoes/shell/DisplayProperties.jsx`.

## Out of scope

- Other screensavers, passwords and Settings options.
- Power management.

## Acceptance

- Choosing Pipes, a wait of 1 minute and OK, then leaving the shell idle, starts the screensaver after one minute; the time is driven by a fake clock in a new browser test.
- Any key or mouse move ends it; the windows and focus are as they were.
- Preview starts it at once; (None) never starts.
- The choice and wait survive a reload.
- Captures of the running screensaver at 800x600 and of the monitor preview are in the job folder.
- The Screen Saver tab still fits the sheet with no scrollbar at 800x600, and the dialog tests pass.
