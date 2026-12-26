---
opened: 2026-12-27
landed: 2026-12-26
---

# F123 · The pressed task button and the scrollbar track follow the Windows 98 rule for each scheme

## Outcome

In High Contrast Black, Rainy Day and Spruce, the pressed taskbar button and the scrollbar track draw a solid scrollbar colour, as Windows 98 does when a scheme's 3D highlight differs from its window colour; the label on the pressed task button becomes easy to read. Windows Standard, Desert and Lilac keep the checkerboard. Today every scheme draws the checkerboard, which in High Contrast Black is white and black under white text. Gap 31 in `spec/quality/2026-12-5.md`, which cites the rule from Wine's source.

## Scope

- Each scheme block in `base.css` gets `--scrollbar` and `--scrollbar-fill`: the checkerboard for the three schemes whose highlight equals their window colour, a solid `--scrollbar` for the other three.
- The pressed task button and the scrollbar track both read `--scrollbar-fill`; the second spelling of the checkerboard goes.
- The worker picks each scheme's Scrollbar colour, close to that scheme's face colour, and names the values in the PR. These are our own values, not Microsoft's.
- Start at the checkerboard in `windoes/styles/taskbar.css`.
- Stay inside `base.css`, `taskbar.css` and `tests/test-colour-schemes.js`.

## Out of scope

- Other dithers (the Shut Down screen).
- Scrollbar arrows and thumbs.

## Acceptance

- In High Contrast Black, Rainy Day and Spruce, the pressed task button's background is a solid colour; in the other three schemes it is the checkerboard; `tests/test-colour-schemes.js` checks each and fails on the old code.
- The scrollbar track follows the same rule in each scheme.
- Windows Standard captures stay byte-identical.
- 1x captures of the taskbar with a pressed button, in each scheme, are in the job folder.
