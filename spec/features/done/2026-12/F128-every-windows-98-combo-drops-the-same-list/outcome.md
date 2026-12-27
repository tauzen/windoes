# Outcome

The Explorer address list, IE AutoComplete and the dialog drop-down lists are drawn by one `.drop-list` rule in `controls.css`, and share `listKey()` and `useChosenLineInView()` from `windoes/shell/drop-list.js`. Address-list lines are now 13 px, like dialog drop-downs; the Scheme list was pixel-identical. Open gap for the next quality pass: 98 shows a folder icon on each line of the Explorer address list. The owner merged PR #292 as `ff3172c11ffbb7edb70b62ad91276fd5ea897a5c` after the review bot approved it with no findings.
