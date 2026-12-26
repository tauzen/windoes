## Review

- Commit: f9dc5844c6a0708a5f20b04b5d1b3d0370d28eee
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/styles/base.css:270 — Firefox scrollbar tracks still ignore the per-scheme Scrollbar colour
   Reproduce: Open the simulator in Firefox, apply High Contrast Black, and inspect any shell scrollbar: scrollbar-color remains var(--button-face) var(--button-light), so the track is #c0c0c0 instead of the scheme's #000 Scrollbar colour; Rainy Day and Spruce similarly keep --button-light rather than --scrollbar.
   Expected: The Firefox scrollbar rule should consume the new per-scheme scrollbar value so solid-fill schemes render their track with --scrollbar rather than the unrelated --button-light colour.

### Manual testing

- Served exact head f9dc5844c6a0708a5f20b04b5d1b3d0370d28eee with Vite on strict unused port 41787 and exercised Display Properties in Chromium.
- Applied High Contrast Black through the UI, opened My Computer, and confirmed the active task button and WebKit scrollbar track compute to solid black with white task text; Windows Standard exposed the checkerboard custom property before applying the new scheme.
- Reviewed the exact base-to-head diff, scheme/taskbar/scrollbar CSS, test changes, and file history; Firefox was not available in the browser harness and local automated suites were not run as required.
