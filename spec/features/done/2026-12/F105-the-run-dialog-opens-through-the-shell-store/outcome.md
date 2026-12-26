# Outcome

The Run dialog opens and closes through the `dialogs.runOpen` store flag (`RUN_DIALOG_OPEN`, `RUN_DIALOG_CLOSE`), and the `WindoesApp.runDialog` handle is gone. In review the coordinator moved the Open field's reset to closing, so a reopened dialog never paints the last command. The owner merged PR #264 as `5686bc60ea1f869bf3521c27b52c7474b06dfcbe` after the review bot approved it with no findings.
