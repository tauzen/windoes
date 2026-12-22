// Checks that every page Internet Explorer opens by itself (Home, Search and the
// Favorites, from `windoes/favorites.js`) still allows being shown in a frame.
// It reads live sites, so it is not part of `npm test`; run it before changing
// those pages, and when a user reports one of them showing the error page.
//
//   npm run check:ie-sites
//
// A site refuses when its final response sends `X-Frame-Options` or a CSP
// `frame-ancestors` rule that does not allow every site (issue #246).
import { FAVORITES, HOME_PAGE, SEARCH_PAGE } from '../windoes/favorites.js';

const pages = [
  { name: 'Home', url: HOME_PAGE },
  { name: 'Search', url: SEARCH_PAGE },
  ...FAVORITES,
];

// The framing rule the final response sends, or null when it allows framing.
function refusal(headers) {
  const xfo = headers.get('x-frame-options');
  if (xfo) return `X-Frame-Options: ${xfo}`;
  const csp = headers.get('content-security-policy') || '';
  const rule = csp
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.toLowerCase().startsWith('frame-ancestors'));
  if (rule && !/(^|\s)\*(\s|$)/.test(rule.slice('frame-ancestors'.length))) return rule;
  return null;
}

let failed = 0;
for (const { name, url } of pages) {
  try {
    const response = await fetch(url, { redirect: 'follow' });
    const why = refusal(response.headers);
    if (!response.ok || why) failed += 1;
    console.log(
      `${!response.ok || why ? 'REFUSES' : 'ok     '} ${name}: ${url} -> ${response.url} (${response.status}${why ? `, ${why}` : ''})`
    );
  } catch (error) {
    failed += 1;
    console.log(`FAILED  ${name}: ${url} (${error.message})`);
  }
}
process.exitCode = failed ? 1 : 0;
