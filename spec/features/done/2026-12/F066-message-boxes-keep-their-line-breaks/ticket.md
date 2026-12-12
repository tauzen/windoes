---
opened: 2026-12-09
landed: 2026-12-12
---

# F066 · Message boxes keep their line breaks

## Outcome

A message box shows each line of its text on its own line, as Windows 98 does. Today every message box draws a line break as a space, so the random error messages that have two paragraphs, such as the Internet Explorer page fault and the Dial-Up Networking error, run together on one line. The worker on the product text change (F063) found this in a screenshot.

## Scope

- The message box text keeps the line breaks in its string and wraps long lines as before.
- Starting seam: the `.dialog-text` rule in `windoes/styles/dialogs.css`.
- A browser test shows a two-line message box drawing two text lines.

## Out of scope

- Message texts and their wording.
- Run, file chooser and Shut Down dialog layout.

## Acceptance

- The Internet Explorer random error shows its two paragraphs on separate lines, with a blank line between them.
- A single-line message wider than the box still wraps inside the box.
- The new browser test fails on the old CSS and passes on the new.
- 1x captures of a one-line message box are unchanged.
