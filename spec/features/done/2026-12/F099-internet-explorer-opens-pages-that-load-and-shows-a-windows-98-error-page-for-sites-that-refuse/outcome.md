# Outcome

Internet Explorer's Search opens Wiby and every Favorite and Home opens a page that loads in the frame; the list lives in `windoes/favorites.js`. A site that refuses framing (27 measured hosts, plus enforced `frame-ancestors` reports in Chromium) shows our Windows 98 "The page cannot be displayed" page, with no way out of the shell. `npm run check:ie-sites` checks the live framing headers outside CI. Fixes issue #246. The owner merged PR #254 as `d42ccd13f8575059e1c5ff1902b4f8726260ce0a`.
