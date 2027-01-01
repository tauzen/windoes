## Review

- Commit: 0cae15e4c862acb2755a479503c6455c00980eb3
- Verdict: CHANGES_REQUESTED
- CI at review time: PASS
- Supersedes: none

### Findings

1. [BLOCKING] windoes/shell/AddressBar.jsx:42 — The address history's selected row is not exposed to assistive technology: aria-selected is unsupported on role=menuitem, and Chromium omits the selected state from its accessibility tree.
   Reproduce: In My Computer, open C:, click the Address drop button, and inspect the C: row in Chromium DevTools' Accessibility pane. The DOM has aria-selected=true but the row's computed accessibility properties do not include selected.
   Expected: Expose the current address via a supported role/state combination, such as listbox/option with aria-selected, while preserving keyboard navigation and focus return.
2. [NON-BLOCKING] windoes/styles/window.css:451 — The address history inherits a separate hover highlight, so using arrows with the pointer still over another row shows two identically highlighted choices even though only one has aria-selected=true.
   Reproduce: Open C: from My Computer, open the Address drop list, move the pointer over C:, then leave it there and press Down. Both C: and My Computer are blue; Enter activates My Computer.
   Expected: Only the active destination uses the selection color. Cover the visual state as well as aria-selected when switching from pointer to keyboard.

### Manual testing

- Served the exact detached head on strict port 43142 and exercised it in Chromium at 800x600.
- Confirmed the initial highlight and per-location icons in Explorer and Recycle Bin; verified Explorer F4, Up/Down, Enter selection, and Escape focus return.
- Navigated between two local HTML files in IE and verified Back selects the older page and both rows show the page icon.
- Confirmed Chromium's accessibility tree omits the selected state and reproduced two visual highlights when mixing pointer and keyboard.
- Both GitHub check runs passed on the exact head; no local automated suites, lint, or type-checks were run.
