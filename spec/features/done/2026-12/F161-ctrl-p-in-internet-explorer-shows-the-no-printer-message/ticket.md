---
opened: 2026-12-31
landed: 2026-12-31
---

# F161 · Ctrl+P in Internet Explorer shows the no-printer message

## Outcome

Pressing Ctrl+P with Internet Explorer focused shows the same "no printer is installed" message that File > Print shows, as Internet Explorer opens Print. Today the browser's own print preview of the Windoes page opens.

## Scope

- Start at Internet Explorer's key handling in `windoes/ie-window.jsx`: Ctrl+P shows the no-printer message and stops the browser's print.
- The check goes in `tests/test-print-no-printer.js`.

## Out of scope

- Ctrl+P on the desktop or in My Computer, where Windows 98 does nothing.
- Ctrl+P inside a page loaded in the IE frame.

## Acceptance

- With IE's address field focused, Ctrl+P shows the no-printer message; the test checks that the key is trusted and its default is prevented, and fails on the old code.
- File > Print in IE still shows the same message.
- `tests/test-print-no-printer.js` passes.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 41.
