---
opened: 2026-12-06
landed: 2026-12-06
---

# F055 · Random crashes read like Windows 98 and come less predictably

## Outcome

The random blue screens and error boxes stay as a joke, but every text reads like Windows 98, and they come at less regular, longer intervals, so a user can look around the shell for a while before the next one. Today a blue screen comes every 2 to 6 minutes and an error box every 1 to 4 minutes, from a short fixed list. Some texts use Windows XP wording, and the tray volume message names an XP Control Panel category.

## Scope

- Rewrite every random error, blue screen and the tray volume message in Windows 98 wording; drop or reword the XP-only phrases.
- Add more messages to both lists, so repeats are rarer.
- Longer, more random intervals: a longer quiet time after boot and after each dismissal, a wider random spread, and no repeat of the last message.
- Keep the timing values in `windoes/simulator.config.js` next to the messages, so they can be tuned in one place.
- Starting seam: `scheduleRandomBSOD` and `scheduleRandomError` in `windoes/bsod.js`.

## Out of scope

- Blue screen layout and font (F050).
- Turning the timers off.

## Acceptance

- A grep of `simulator.config.js` and the shell finds no "We are sorry for the inconvenience", "has encountered a problem and needs to close" or "Printers and Other Hardware".
- No two random messages in a row are the same.
- A unit test with a fixed random source shows the first crash comes no sooner than the configured quiet time after boot, and intervals vary across the configured range.
- `tests/test-bsod.js` passes.

## Notes

Owner decision, 2026-12-06: keep the timers, fix the wording, add more randomness and longer timeouts. "Longer timeouts" is read as longer quiet time between crashes; the exact values are the worker's call, recorded in the PR. Start after the taskbar behaviour change (F046), which moves the volume message.
