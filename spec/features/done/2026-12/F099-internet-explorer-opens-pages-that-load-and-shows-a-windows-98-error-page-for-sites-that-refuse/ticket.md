---
opened: 2026-12-21
landed: 2026-12-23
---

# F099 · Internet Explorer opens pages that load, and shows a Windows 98 error page for sites that refuse

## Outcome

Internet Explorer's own buttons lead to pages that load, and a site that refuses to be shown in a frame gets our own Windows 98-style "cannot be displayed" page instead of the host browser's error. Today the Search button opens Google, which always refuses, and every refusing site shows Chrome's "refused to connect" page inside the 98 window. The owner chose this on issue #246 (options 1 and 2 of `spec/research/ie-more-websites/report.md`), with one rule: the illusion of Windows 98 is a must, so nothing leaves the shell.

## Scope

- Search opens a search engine that allows framing; Home and every Favorite open pages that load in the frame. Measure each target before choosing it, as the report did; one Favorite may be a Wayback Machine snapshot.
- The favorites list is `windoes/favorites.js`, which the Start menu also reads.
- A refusal is detected before or after loading: a list of hosts measured to refuse (the report's table), plus enforced `frame-ancestors` reports from a `ReportingObserver` where the browser sends them.
- The error page reuses the look of the existing "cannot display" page in `ie-window.jsx`, in our own words in the IE5 manner: the page cannot be displayed, and what to try (check the address, Refresh, Back). It offers no link or button that opens a real browser tab or window, and no archived copy.
- Start at `onSearchClick` and `cannotDisplayPage` in `windoes/ie-window.jsx`.
- Stay inside `ie-window.jsx`, `favorites.js`, the IE rules in `windows-ie.css`, `tests/test-start-menu.js` (it opens a favorite) and a new `tests/test-ie-pages.js`. Do not edit `fs-explorer.jsx`, `my-computer-*.jsx`, `ExplorerContextMenu.jsx`, the reducer, `notepad-explorer.css` or the Explorer tests; another job owns them.

## Out of scope

- A proxy, a header check on a server, or a browser extension.
- Wayback "time travel" and archived copies.
- Opening anything outside the shell.

## Acceptance

- A browser test clicks Search, Home and each Favorite, and each frame commits a real page, not `chrome-error://chromewebdata/`.
- Typing `google.com` or `github.com` shows our 98 error page, not the browser's.
- A locally served page with `frame-ancestors 'none'`, on a host not in the list, shows our error page in Chromium.
- The error page has no link or control that opens a new browser tab or window.
- A 1x capture of the error page shows palette colours only.
