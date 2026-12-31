---
opened: 2026-12-29
landed: 2026-12-31
---

# F148 · Paint reopens at its normal size after a narrow launch

## Outcome

If Paint is opened on a narrow screen, closed, and opened again after the screen gets wider in the same session, it opens at its normal 620 px size. Today, with the shared window placement rule (F134), Paint keeps the narrow size it reported the first time. This is the review bot's second finding on PR #311; the owner merged that PR and asked for this fix next.

## Scope

- Start at `setPreferredSize` and the `paint-resize` handling in `windoes/app-windows.jsx`: an app whose layout fills its frame must not turn a size it reported on a narrow screen into its preferred size.
- Keep the shared placement rule in `windoes/styles/window.css` as it is: a window shrinks first; an app with fixed-size content moves.
- Add the case to `tests/test-window-placement.js`.
- Paint's layout fills its frame, so the shell needs no size report from it: the `paint-resize` message goes from the Paint app as well.
- On the touch layout a window moves before it shrinks, so a window that does not fit takes the whole screen width instead of keeping its desktop left edge; without this, Paint at 320 px opens 160 px wide once it stops reporting a fixed size.

## Out of scope

- Remembering window positions or sizes across reloads.
- Other apps' size reports, unless the same rule covers them.

## Acceptance

- At 320x568, open Paint and close it; change the viewport to 800x600 and open Paint again: its frame is the same width as a fresh launch at 800x600. `tests/test-window-placement.js` checks this and fails on the old code.
- At 800x600 Solitaire, Minesweeper and Winamp still open at the size they report, wholly on screen.
- On the touch layout (320x568, 568x320) every window is as wide as its preferred box or the whole screen, whichever is narrower; `tests/test-window-placement.js` checks this and fails on the old code.
- `tests/test-window-placement.js`, `tests/test-window-manager.js` and `tests/test-icons.js` pass.

Detail: `spec/features/done/2026-12/F134-every-window-opens-wholly-on-screen-above-the-taskbar/review-2.md`.
