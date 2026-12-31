---
opened: 2026-12-29
landed: 2026-12-31
---

# F149 · A window caption that does not fit ends in an ellipsis

## Outcome

A window caption too long for its title bar ends in "..." before the caption buttons, as Windows 98 does and as the taskbar buttons already do. Today, on a phone, the Internet Explorer caption is cut through the middle of a letter.

## Scope

- Start at the caption span in the title bar rules of `windoes/styles/window.css`: the caption text gets `text-overflow: ellipsis` inside the part that already hides overflow.
- Every window's caption gets the rule from the shared title bar, not per window.

## Out of scope

- Caption font, height or button sizes.
- Task button labels, which already end in an ellipsis.

## Acceptance

- At 320x568, the Internet Explorer caption ends in an ellipsis and no letter is cut; a capture in the job folder shows it.
- A browser test checks that the IE caption at 320x568 overflows with `text-overflow: ellipsis` and stays inside the title bar left of the caption buttons; it fails on the old code.
- At 800x600 a caption that fits draws as before.
- `tests/test-winamp-title-bar.js` and `tests/test-task-labels.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 31.
