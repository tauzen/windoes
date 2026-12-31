---
opened: 2026-12-31
landed: 2026-12-31
---

# F157 · The file chooser's Look in and Files of type are drop-down lists

## Outcome

In the Open and Save As dialogs, Look in and Files of type are drawn as Windows 98 drop-down lists, each with its arrow button. Today they are two hand-built boxes with no arrow, and Files of type has its own focus rule.

## Scope

- Start at the Look in and Files of type fields in `windoes/shell/FileChooserDialog.jsx`: each renders as a one-option `DropDownList`.
- Files of type keeps the id `fileChooserFileType`, so Alt+T still reaches it.
- The hand-built field rules in `windoes/styles/dialogs.css` go.

## Out of scope

- More options in either list, or new file types.
- The file list or the File name field.

## Acceptance

- `grep -n "file-chooser-location\|file-chooser-filetype" windoes` finds nothing.
- At 800x600, the Save As dialog shows both fields with an arrow button; a capture in the job folder shows it.
- Alt+T focuses `#fileChooserFileType`; `tests/test-access-keys.js` passes.
- `tests/test-file-chooser-overwrite.js`, `tests/test-dialog-fits-screen.js` and `tests/test-colour-schemes.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 11.
