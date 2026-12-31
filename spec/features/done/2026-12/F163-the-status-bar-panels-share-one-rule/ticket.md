---
opened: 2026-12-31
landed: 2026-12-31
---

# F163 · The status bar panels share one rule

## Outcome

The sunken status bar panels of My Computer, Explorer and Internet Explorer are drawn by one rule, so a later fix to a status panel edits one place. No visible change.

## Scope

- Start at `.status-left` and `.status-right` in `windoes/styles/window.css` and `.ie-status-panel` in `windoes/styles/windows-ie.css`: one grouped rule; each panel keeps its width or flex.

## Out of scope

- Status bar contents or icons.

## Acceptance

- `grep -c "edge-thin-sunken" windoes/styles/window.css windoes/styles/windows-ie.css` drops by two.
- At 800x600, captures of the My Computer and IE status bars before and after match (job folder).
- `tests/test-explorer-status-icon.js` and `tests/test-recycle-bin.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 16.
