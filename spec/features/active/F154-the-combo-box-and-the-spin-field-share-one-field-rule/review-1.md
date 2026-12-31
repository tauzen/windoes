## Review

- Commit: 448560e3782246c7356686c6867d3e13b9b5ad9d
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/styles/controls.css:32 — The shared rule removes the Wait field's keyboard focus ring without replacing it; the field frame no longer tells keyboard users when it has focus, and the new test locks in only the removal.
   Reproduce: In Chromium, open Display Properties > Screen Saver, select Pipes, focus Preview, then press Tab once. Confirm document.activeElement.id is displayWait and matches(':focus-visible') is true; the input and its frame both have outline-style none, with no change to the frame's bevel.
   Expected: Keep a visible keyboard focus indicator on Wait, such as a contrasting Windows 98-style dotted inset marker, without requiring the browser's default ring. Cover the replacement on keyboard focus in the regression check.

### Manual testing

- Served the exact detached head with Vite on strict port 19326; in Chromium verified the disabled spin arrow mask, enabled Wait by selecting Pipes, tabbed from Preview into Wait, and checked that ArrowUp and the down button changed the value in opposite directions.
- Opened Run in Chromium and verified the combo arrow still resolves the 7-by-4 SVG mask. The merge preview against exact current main was clean and preserved the unrelated F153 closure. No local automated suites were run.
