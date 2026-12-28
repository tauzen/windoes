import { patternById, patternMask, wallpaperById, wallpaperUrl } from '../desktop-backgrounds.mjs';

// The layers a desktop background draws over the desktop colour: the pattern
// in the pattern colour, then the wallpaper placed by its display choice.
// The desktop draws them full screen; the monitor previews draw the same
// layers scaled down (DisplayProperties.jsx).

/** @param {{ pattern: string | null }} props */
export function DesktopPattern({ pattern }) {
  const rows = pattern ? patternById(pattern)?.rows : null;
  if (!rows) return null;
  return <div className="desktop-pattern" style={{ maskImage: patternMask(rows) }} />;
}

/**
 * @param {object} props
 * @param {string | null} props.wallpaper
 * @param {import('../desktop-backgrounds.mjs').WallpaperDisplay} props.display
 * @param {import('react').CSSProperties} [props.style] - Size and scale of a preview.
 */
export function DesktopWallpaper({ wallpaper, display, style }) {
  if (!wallpaper) return null;
  const scaling = wallpaperById(wallpaper)?.rendered ? 'wallpaper-smooth' : 'wallpaper-pixels';
  return (
    <div
      className={`desktop-wallpaper wallpaper-${display} ${scaling}`}
      style={{ ...style, backgroundImage: `url("${wallpaperUrl(wallpaper)}")` }}
    />
  );
}
