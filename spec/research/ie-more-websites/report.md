# Why most websites do not display in Windoes Internet Explorer

Research for GitHub issue #246 (https://github.com/tauzen/windoes/issues/246). Measured on 2026-12-21. Raw header logs and browser probes are kept outside the repository, in the job folder `.limen/jobs/2026-12-21-issue-246-task-issue-246-c920559f/` (`headers/*.txt`, `headers/summary.json`, `probe/`).

## Summary

- The cause is server policy, not a Windoes bug. The IE window shows every page in an `<iframe>` (`windoes/ie-window.jsx`). Many sites send `X-Frame-Options` or a CSP `frame-ancestors` rule. The browser then refuses to draw them inside another site's frame and shows its own error page. 14 of the 41 URLs measured refuse. Every big commercial site measured refuses (Google, Bing, DuckDuckGo, YouTube, GitHub, BBC, CNN, Reddit, Hacker News), except Wikipedia. Retro and hobby sites (The Old Net, wiby.me, FrogFind, Neocities user sites) and Wayback snapshots frame.
- Windoes cannot remove these headers from a static GitHub Pages site. Only a server between the user and the site can.
- The parent page cannot reliably see the refusal. In Chromium a refused frame and a good frame look the same from outside. One partial signal exists (CSP reports, see section 2), and it misses Google and YouTube.
- The best path needs no server: make the built-in buttons lead to pages that load, show our own 98-style "cannot be displayed" page for hosts we know refuse, and offer the Internet Archive's copy of the page. Wayback Machine snapshots frame fine even for Google and GitHub.

## 1. The cause, measured

Method: `curl -sS -L -D -` with a Chrome user agent, last response after redirects (logs in `headers/`). Nine URLs were then loaded in sandboxed iframes in Playwright Chromium (`probe/probe-results.json`, `probe/probe-wayback.json`). The iframes used the same `sandbox="allow-scripts allow-same-origin"` and `referrerpolicy="no-referrer"` that Windoes uses for remote pages.

The two headers:

- `X-Frame-Options: DENY` or `SAMEORIGIN` forbids framing by other sites (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options, RFC 7034 https://www.rfc-editor.org/info/rfc7034).
- `Content-Security-Policy: frame-ancestors ...` lists the sites that may frame the page (https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors). Sites use both as a clickjacking defence (https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Clickjacking).

"Frames" means: no refusing header, and, where probed, Chromium committed the real document instead of `chrome-error://chromewebdata/`.

| Site (URL measured)                                                                                                       | Refusing header                                                      | Frames in Windoes                                |
| ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| Google (`google.com` -> `www.google.com`)                                                                                 | XFO `SAMEORIGIN`                                                     | No (probed)                                      |
| Bing (`www.bing.com`)                                                                                                     | XFO `SAMEORIGIN`                                                     | No                                               |
| DuckDuckGo (`duckduckgo.com`, `html.duckduckgo.com/html/`)                                                                | XFO `SAMEORIGIN`, `frame-ancestors 'self'`                           | No                                               |
| YouTube (`www.youtube.com`)                                                                                               | XFO `SAMEORIGIN`                                                     | No (probed)                                      |
| YouTube embed (`www.youtube.com/embed/<id>`)                                                                              | none                                                                 | Frames, but the player shows error 153, see note |
| GitHub (`github.com`)                                                                                                     | XFO `deny`, `frame-ancestors 'none'`                                 | No (probed)                                      |
| BBC (`www.bbc.co.uk`)                                                                                                     | XFO `DENY`, `frame-ancestors 'none'`                                 | No (probed)                                      |
| CNN (`edition.cnn.com`)                                                                                                   | `frame-ancestors` CNN hosts only                                     | No                                               |
| Hacker News (`news.ycombinator.com`)                                                                                      | XFO `DENY`                                                           | No                                               |
| Old Reddit (`old.reddit.com`)                                                                                             | XFO `SAMEORIGIN` (and 403 to curl)                                   | No                                               |
| OpenStreetMap (`www.openstreetmap.org`)                                                                                   | XFO `SAMEORIGIN`                                                     | No                                               |
| Neocities home (`neocities.org`)                                                                                          | XFO `DENY`                                                           | No                                               |
| Space Jam 1996 (`www.spacejam.com/1996/`)                                                                                 | XFO `SAMEORIGIN`                                                     | No                                               |
| Wikipedia (`wikipedia.org`, `en.wikipedia.org/wiki/Windows_98`)                                                           | none enforced; report-only `frame-ancestors`                         | Yes (probed), see note                           |
| archive.org home                                                                                                          | none                                                                 | Yes                                              |
| Wayback snapshot, toolbar (`web.archive.org/web/1999/http://www.microsoft.com/`)                                          | none                                                                 | Yes                                              |
| Wayback snapshot, no toolbar (`.../19990125094845if_/http://www.microsoft.com/`)                                          | none                                                                 | Yes (probed)                                     |
| Wayback raw (`.../19990125094845id_/...`)                                                                                 | none                                                                 | Yes                                              |
| Wayback Google 1999 (`/web/1999if_/http://www.google.com/`)                                                               | none (original XFO renamed)                                          | Yes (probed)                                     |
| Wayback GitHub 2020 (`/web/2020if_/https://github.com/`)                                                                  | none (original XFO renamed)                                          | Yes (probed)                                     |
| Wayback Space Jam 1997 (`/web/1997if_/http://www.spacejam.com/`)                                                          | none                                                                 | Yes (probed)                                     |
| The Old Net (`theoldnet.com`)                                                                                             | none                                                                 | Yes (probed)                                     |
| OldWeb.today (`oldweb.today`)                                                                                             | none                                                                 | Yes (probed)                                     |
| Neocities user site (`district.neocities.org`)                                                                            | none                                                                 | Yes (probed)                                     |
| Neocities user sites with own domain (`cinni.neocities.org` -> `cinni.net`, `melonking.neocities.org` -> `melonking.net`) | none                                                                 | Yes                                              |
| example.com                                                                                                               | none                                                                 | Yes (probed)                                     |
| wiby.me search (`wiby.me`, `wiby.me/?q=windows+98`)                                                                       | none                                                                 | Yes (probed)                                     |
| FrogFind (`https://frogfind.com/`)                                                                                        | none                                                                 | Yes (probed)                                     |
| 68k.news (`http://68k.news/`)                                                                                             | none, but HTTP only (redirected to frogfind.com when measured)       | No: mixed content, see note                      |
| textfiles.com (`http://textfiles.com/`)                                                                                   | none, but HTTP only                                                  | No: mixed content                                |
| Windows 93 (`www.windows93.net`)                                                                                          | none                                                                 | Yes                                              |
| info.cern.ch                                                                                                              | none (`http://` 200; `https://` has an expired certificate for curl) | Unclear: HTTPS certificate failed for curl       |

Notes on the table:

- **Wikipedia may stop working.** It sends a report-only `frame-ancestors` that lists only Wikimedia hosts. Chromium logged it as a violation for our frame ("violates the following report-only Content Security Policy directive", `probe/probe-results.json`). Report-only does not block today (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only). If Wikimedia makes it enforcing, the current Favorites entry `https://wikipedia.org` breaks. [INFERENCE: no announcement found.]
- **Wayback renames the original refusal headers.** The GitHub 2020 snapshot carries `x-archive-orig-x-frame-options: deny`. The Wayback response's own CSP has no `frame-ancestors` (`headers/wayback-github-2020.txt`). So snapshots of sites that refuse today still frame.
- **Mixed content.** Windoes is served over HTTPS (`https://tauzen.github.io/windoes/`). Browsers block an `http://` iframe in an HTTPS page (https://developer.mozilla.org/en-US/docs/Web/Security/Mixed_content). Many retro-only sites are HTTP only. This was not probed: the probe page was served over plain HTTP.
- **YouTube embeds need a Referer.** The embed URL frames, but the player showed "error 153". YouTube requires embedders to send an HTTP Referer (https://support.google.com/youtube/answer/171780, https://developers.google.com/youtube/terms/required-minimum-functionality). Windoes sets `referrerPolicy="no-referrer"` on the frame. [INFERENCE: error 153 comes from that policy; not tested with a Referer.]
- **Latency.** Wayback snapshots loaded slowly in the probe: 7.6 s (Google 1999) and 23.7 s (Space Jam 1997). The GitHub 2020 snapshot had not fired `load` after 40 s. One GeoCities 1999 request timed out after 25 s in curl.
- **GitHub Pages cannot change this.** It serves fixed headers, with no `_headers` file or other header config (https://github.com/orgs/community/discussions/54257, https://github.com/orgs/community/discussions/199121). It could not strip the headers anyway: they belong to the framed site's response, not to Windoes.

## 2. Can Windoes detect a refusal and show a 98-style page?

Partly, and only with help.

Measured in Chromium (`probe/probe-results.json`), for refused frames (Google, YouTube, GitHub, BBC), a working frame (example.com) and a host that does not exist:

- The `load` event fires on every one of them.
- `contentWindow.location.href` and `contentWindow.origin` throw `SecurityError` on every one.
- `contentWindow.length` is 0 on every one.
- Resource Timing entries for the iframes all have `responseStatus` 0 and `transferSize` 0.
- A `securitypolicyviolation` listener in the parent receives nothing.

So the parent cannot tell a refusal from a good page by any of these signals. Load time does not help either: example.com (61 ms) loaded as fast as refused pages (51 to 173 ms).

One partial signal exists. A `ReportingObserver` in the parent page received a `csp-violation` report, `effectiveDirective: "frame-ancestors"`, `disposition: "enforce"`, for GitHub and BBC. It received `disposition: "report"` for Wikipedia (`probe/` run of `index.html`). It received nothing for the X-Frame-Options refusals (Google, YouTube). API reference: https://developer.mozilla.org/en-US/docs/Web/API/ReportingObserver/ReportingObserver, https://developer.mozilla.org/en-US/docs/Web/API/CSPViolationReport. This was seen in Playwright's Chromium 1.59 build only. Firefox could not launch on this machine (missing `libgtk-3`). Whether other browsers send the report to the embedder is not proven.

Ways to decide "refused" before or after loading:

1. **Known-refuser host list (static, no server).** Keep a short list of hosts measured to refuse: google, bing, duckduckgo, youtube.com except `/embed/`, github.com, bbc.co.uk, cnn.com, news.ycombinator.com, reddit.com, openstreetmap.org, neocities.org apex. For those hosts, render our own page through `srcdoc` instead of loading the frame. Covers the screenshot case. The list goes stale and misses unknown sites.
2. **Chromium CSP report (no server).** Listen with `ReportingObserver` for `frame-ancestors` reports with `disposition: "enforce"` whose `blockedURL` matches the current page, then swap in our page. Catches `frame-ancestors` refusals on hosts that are not in the list. It misses X-Frame-Options-only sites. Chromium only, as far as measured.
3. **Header check endpoint (needs a server).** A small function fetches the target's headers and answers "framable or not". It is exact for every site. It needs hosting (section 3, option F), and every typed URL goes to that server.

Windoes already has a 98-style error page: `cannotDisplayPage()` in `windoes/ie-window.jsx`, used for missing local files. A refusal page can reuse it with different wording, plus two actions: view the archived copy (option B), and open the site in a real browser tab (option D).

## 3. Options

### A. Built-in buttons and Favorites that load

- **How:** Point Search at a frame-friendly engine and replace the Favorites list with measured frame-friendly sites. Today the Search button opens `https://www.google.com`, which always refuses, so the toolbar itself produces the error in the issue screenshot. Candidates: wiby.me (frames, period-style search), FrogFind over HTTPS (frames), The Old Net, OldWeb.today, Neocities user sites, Wayback snapshots, Wikipedia, example.com.
- **Opens:** only the curated set, plus whatever those pages link to inside their own frame.
- **Cost:** small; content and constants in `windoes/ie-window.jsx`.
- **Hosting:** none.
- **Privacy and security:** the same as today, because the frames stay cross-origin and sandboxed. The chosen sites learn the visitor's IP address, as any visited site does.
- **Legal or terms of service:** linking and framing sites that permit framing. [INFERENCE: low risk.] A curated site can add a refusal header at any time.

### B. Wayback time-travel mode

- **How:** Rewrite the typed address to `https://web.archive.org/web/<year>if_/<url>`. The `if_` modifier hides the Wayback toolbar, and `id_` returns the raw page (https://en.wikipedia.org/wiki/Help:Using_the_Wayback_Machine). Wayback redirects to the nearest capture (measured: `1999` -> `19991129021746`). The Availability API (`https://archive.org/wayback/available?url=...&timestamp=...`, https://archive.org/help/wayback_api.php) returns the closest snapshot as JSON. It sent `access-control-allow-origin: *` when measured, so Windoes can call it from the page. Two ways to expose it: a menu or toolbar setting "Browse as of 1999", or an action on the refusal page ("View this page as it was in ...").
- **Opens:** any site the Internet Archive captured, including ones that refuse today: Google 1999 and GitHub 2020 were probed and render. It fits a 98 SE desktop: the user sees the web of 1998 to 2001.
- **Cost:** small to medium. Address rewriting and a year setting. The address bar cannot follow link clicks inside the frame, because the frame is cross-origin. That limit exists today for all remote pages. Relative links in an `if_` page stay in `if_` mode. Absolute links are rewritten to `/web/<timestamp>/...` without `if_` (seen in the Google 1999 snapshot HTML). [INFERENCE: those show the Wayback toolbar.]
- **Hosting:** none. It depends on archive.org being up. It is slow: 7 to 24 s per page measured, and one 25 s timeout.
- **Privacy and security:** every page the user visits in this mode is requested from archive.org, with the user's IP address. The frame stays cross-origin under the existing sandbox, so the sandbox principle holds. Archived pages run their old scripts on the `web.archive.org` origin, not on ours.
- **Legal or terms of service:** the Internet Archive Terms of Use govern use of the Wayback collection (https://archive.org/about/terms). The page did not render in the reader tool here. An owner should read it before shipping a feature that sends all users there. The Archive states it does not guarantee copyright status of what it holds (https://help.archive.org/help/rights). Windoes only links and frames; it does not copy content.

### C. Our own "cannot be displayed" page for refusals

- **How:** Section 2, methods 1 and 2: a host list plus the Chromium CSP report, rendered through the existing `cannotDisplayPage()` style, with actions for B and D.
- **Opens:** nothing new by itself. It replaces Chrome's error with a 98 SE page and gives a way forward.
- **Cost:** small to medium.
- **Hosting:** none.
- **Privacy and security:** none added. The page is `srcdoc` under the opaque `allow-scripts` sandbox, like local files today.
- **Legal or terms of service:** none.

### D. Open in a real browser tab

- **How:** an action on the refusal page or in the File menu calls `window.open(url, '_blank', 'noopener')`. The call must come from a user click in the shell, not from inside the sandboxed `srcdoc` page. That page has no `allow-popups`, and adding it would weaken the sandbox.
- **Opens:** every site, with the user's own cookies and logins.
- **Cost:** very small.
- **Hosting:** none.
- **Privacy and security:** the site runs outside Windoes entirely, so there is no sandbox concern. `noopener` cuts the link back to Windoes.
- **Legal or terms of service:** none.
- **Downside:** it leaves the Windows 98 illusion. It is a fallback, not a fix.

### E. Self-hosted archives replayed inside Windoes (ReplayWeb.page / wabac.js)

- **How:** record a small set of retro sites into WACZ files and replay them in the browser with a service worker (https://replayweb.page/docs/embedding, https://github.com/webrecorder/wabac.js). This is static hosting, with no server code.
- **Opens:** only what we archive, but it is fast, offline, and never refused.
- **Cost:** medium to high: tooling, curation, and size. GitHub Pages limits the published site to 1 GB (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
- **Hosting:** fits GitHub Pages if small.
- **Privacy and security:** the replay service worker and the replayed pages would run on the Windoes origin unless served from a separate origin. Windoes keeps the user's files in that origin's storage. Archived scripts with same-origin access would break "touch only the files the user picked". It needs its own origin, so it is no longer a single static site.
- **Legal or terms of service:** highest of the no-server options. We would redistribute copies of third-party sites. Each archived site needs a licence check, and "our own art only" in the vision suggests the owner decides site by site.

### F. Header-stripping or rewriting proxy

- **How:** a server fetches the page, removes `X-Frame-Options` and `frame-ancestors`, rewrites links back through itself, and serves the result. Self-hosted options include a Cloudflare Worker: free plan 100,000 requests a day and 10 ms CPU per request (https://developers.cloudflare.com/workers/platform/limits). Third-party "CORS proxies" also exist.
- **Opens:** in theory most sites. In practice modern sites break: script-built URLs, cookies, logins (third-party cookie limits, https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies/Partitioned_cookies), bot checks.
- **Cost:** high, and continuous maintenance.
- **Hosting:** a second service outside GitHub Pages, with an account, billing limits and monitoring.
- **Privacy and security:** worst of all options. All browsing goes through our server, which sees every URL and any form data. If the proxy serves pages from the Windoes origin, the proxied scripts can read the user's files, so it must use a separate origin. An unauthenticated fetch-any-URL endpoint is farmed as an open proxy; Cloudflare's own template had this problem (https://github.com/cloudflare/workers-sdk/issues/15660). A third-party proxy hands all of this to a stranger.
- **Legal or terms of service:** the Cloudflare Self-Serve Subscription Agreement restricts uses that burden its network (https://www.cloudflare.com/terms/). A secondary source reports a December 2024 update that bans building proxies (https://blog.renfei.net/en/posts/1626402130325676123); this was not verified in the agreement text. Stripping a site's anti-framing header works around a security control the site chose. Google's terms forbid access "using a method other than the interface and the instructions that we provide" (https://www.google.com/intl/en/toolbar/ie/tos_en.html). YouTube requires embedders to identify themselves (https://developers.google.com/youtube/terms/required-minimum-functionality).
- Not recommended.

### G. Browser extension that strips headers

- **How:** a companion extension removes the headers with `declarativeNetRequest` `modifyHeaders` (https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest).
- **Opens:** most sites, but only for users who install it.
- **Cost:** medium, plus store review for each browser.
- **Privacy and security:** it removes clickjacking protection for the frames the extension matches. It must be scoped to Windoes frames only.
- **Legal or terms of service:** the same site-terms concern as F.
- It goes outside "a static site in the browser". Not recommended.

### H. Others considered

- **OldWeb.today** (emulated period browsers connected to web archives, https://github.com/oldweb-today/oldweb-today) frames fine. It is a good Favorites entry. As the IE engine it is too heavy, and it shows another vendor's browser inside IE.
- **Remote browser rendering** (server-side headless browser, streamed as images) opens every site. It has the cost and privacy profile of F, only worse. Not considered further.

## 4. Recommendation

Ranked by user gain per cost and risk, with the sandbox principle as a hard limit:

1. **A, curated buttons and Favorites.** It removes the exact failure in the screenshot: Search -> Google. No risk, small cost.
2. **C with D, refusal page.** Our 98-style page instead of Chrome's, with "open in a new browser tab".
3. **B, Wayback time travel.** First as the refusal page's "view the archived copy" action, then as a "browse as of <year>" setting. It is the only no-server way to reach sites that refuse today, and it matches the product: a 1998 desktop showing the 1998 web.
4. **E, self-hosted archives.** Only if the owner wants offline, fast retro sites and accepts a second origin and per-site licence checks.
5. **F and G.** Not recommended: they need servers or installs, they weaken framing protection, and they carry terms-of-service risk.

Fixing the Referer for YouTube embeds is a separate small question. The IE frame sets `referrerPolicy="no-referrer"` today, and changing it tells every framed site where the visitor came from, so it is an owner decision.

### First ticket (draft)

`FNNN · Internet Explorer's Search, Home and Favorites open pages that load`

**Outcome.** Clicking Search, Home or any Favorite in the IE window shows a real page instead of the browser's "refused to connect" error. Today the Search button itself opens a site that always refuses.

**Scope.**

- Search goes to a frame-friendly engine (wiby.me or FrogFind over HTTPS).
- Favorites become a curated list of frame-friendly sites, including one Wayback snapshot and one Neocities site.
- Seam: the Search, Home and Favorites targets in `windoes/ie-window.jsx`.

**Out of scope.**

- Detecting refusals for typed addresses.
- Time-travel mode or any proxy.

**Acceptance.**

- A browser test opens IE, clicks Search, and the frame commits a document whose URL is not `chrome-error://chromewebdata/`.
- The same check passes for every Favorite URL.

### Second ticket (draft)

`FNNN · Internet Explorer shows a Windows 98 "cannot be displayed" page when a site refuses to be framed`

**Outcome.** Typing google.com or github.com shows a Windows 98 style error page instead of Chrome's. The page offers the Internet Archive copy of the site and opening it in a real browser tab.

**Scope.**

- Detect a refusal with a list of hosts measured to refuse, plus enforced `frame-ancestors` reports from a `ReportingObserver` (Chromium).
- Reuse the look of the existing missing-file error page.
- "View the archived copy" loads the Wayback `if_` snapshot of the address.
- "Open in a new window" opens from a shell control; the sandboxed page gets no `allow-popups`.

**Out of scope.**

- A server-side header check or a proxy.
- A persistent "browse as of <year>" setting.

**Acceptance.**

- A browser test types `google.com` and the IE frame shows our error page, not `chrome-error://`.
- A locally served page with `frame-ancestors 'none'`, on a host not in the list, shows our error page.
- "View the archived copy" loads a `web.archive.org/web/...if_/` frame.
- "Open in a new window" opens the site in a new browser tab.

**Notes.** The owner decides whether sending visitors' addresses to archive.org is acceptable, and which year the archived copy uses.
