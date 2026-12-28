## Review

- Commit: 2956cec9c61c5ebdd1e0845ac3cdb920974b38fb
- Verdict: CHANGES_REQUESTED
- CI at review time: PENDING
- Supersedes: none

### Findings

1. [BLOCKING] windoes/ie-window.jsx:298 — The More links popup stays open when the responsive layout hides its trigger; the body portal remains active and changes into a four-item menu over the mobile IE frame.
   Reproduce: In Chromium at 800×600, open and maximize Internet Explorer, then click » to show Wikipedia. Without clicking the page, change the viewport to 320×568 in DevTools: the Links band disappears but the popup stays visible over the page, now listing all four links.
   Expected: Dismiss the popup when its trigger stops being visible, including across the mobile breakpoint or when all links fit; a hidden Links band must not leave a floating menu.
2. [NON-BLOCKING] windoes/ie-window.jsx:206 — The count is measured after the current chevron takes its width, so identical window sizes can show different links depending on resize direction.
   Reproduce: In a maximized IE window at 1× in Chromium, resize the viewport from 800 to 820 px wide: Wikipedia stays in the chevron. Resize to 1050 px, then back to 820 px: all four buttons now fit and the chevron is gone. At 820 px the list is 280 px with the chevron and 294 px without it; the four buttons need 288 px.
   Expected: First check whether all buttons fit without a chevron. Reserve chevron width and measure the visible prefix only if they do not.

### Manual testing

- Served exact detached head 2956cec9c61c5ebdd1e0845ac3cdb920974b38fb on Vite strict port 47294 and exercised it in Chromium.
- Clicked FrogFind directly and Wikipedia through the chevron; both navigated the IE iframe without creating a new browser tab, and choosing Wikipedia closed the popup.
- At 320×568 with the popup closed, the band was hidden, Go ended the address row with 4 px of padding, and Favorites contained all four links.
- Reproduced the orphaned popup across the mobile breakpoint and the direction-dependent fit at 820 px. No local automated suites, lint, or type checks were run.
