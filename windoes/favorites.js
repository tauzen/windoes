// The pages Internet Explorer's Home and Search buttons open, and the
// Internet Explorer favorites: one list that Internet Explorer's Favorites
// button and menu and the Start menu's Favorites submenu all read. `name` is
// the site name a menu row shows; `url` is the page it opens. Every site here
// was measured to allow framing (issue #246): one that refuses would show an
// error page in the Internet Explorer window.
export const HOME_PAGE = 'https://example.com';
export const SEARCH_PAGE = 'https://wiby.me/';

export const FAVORITES = [
  { name: 'Example Domain', url: 'https://example.com' },
  { name: 'FrogFind', url: 'https://frogfind.com' },
  { name: 'Internet Archive', url: 'https://archive.org' },
  { name: 'Wiby', url: 'https://wiby.me' },
  { name: 'Wikipedia', url: 'https://wikipedia.org' },
];
