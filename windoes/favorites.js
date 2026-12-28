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

// The Links band of Internet Explorer: the favorites but the home page, which
// has its own Home button. They are favorites, so the same framing rule and
// the same site check (`npm run check:ie-sites`) cover them.
export const LINKS = FAVORITES.filter(({ url }) => url !== HOME_PAGE);

// The menu label of a favorite. A favorite is a shortcut: no access letter,
// as in 98; `&&` keeps a `&` in its name.
export function favoriteLabel({ name }) {
  return name.replaceAll('&', '&&');
}
