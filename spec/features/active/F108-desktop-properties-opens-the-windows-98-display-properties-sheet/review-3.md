## Review

- Commit: 079bb6865f3213191bd4e051e4119f3939ad9c8a
- Verdict: APPROVE
- CI at review time: FAIL
- Supersedes: e3ca00784d32d9502a971d21475d4d03304a5cd3

### Findings

1. [NON-BLOCKING] windoes/shell/TabControl.jsx:76 — Tab selection is wired only to mousedown, so semantic click activation from assistive technology or scripts does not select the tab.
   Reproduce: Open Display Properties and run document.querySelector('#displayProperties-tab-settings').click(); document.querySelector('#displayProperties [aria-selected="true"]').dataset.tabId in DevTools; the result remains background.
   Expected: Dispatching a click on the Settings button selects Settings; focus-specific mouse handling can remain separate if needed.

### Manual testing

- Served exact head 079bb6865f3213191bd4e051e4119f3939ad9c8a with Vite on strict unused port 41789 and used a real Chromium browser at 800x600: desktop right-click Properties opened the sheet without a message box, all six tabs rendered and switched, ArrowRight and Ctrl+Tab switched pages, the monitor matched the desktop colour, Apply stayed disabled, and Escape/Cancel closed it.
- At 320x568, Display Properties, Run, and Open remained within the viewport with title-bar close and action buttons reachable; scrolling exposed the Settings controls while the sheet buttons stayed visible.
- No local automated test, lint, or type-check suites were run per review policy; GitHub CI had one external VM-asset-fetch failure (HTTP 503) and one test run still in progress at review time, which did not change the code verdict.
