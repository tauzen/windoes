import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import WindoesApp from '../app-state.js';
import { APPS, appIconStyle } from '../apps.js';
import { launchApp } from '../launch-helpers.js';
import { recycleBin } from '../recycle-bin.js';
import { DesktopPattern, DesktopWallpaper } from './DesktopBackground.jsx';
import { useLongPressContextMenu } from './long-press.js';

const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

const desktopApps = APPS.filter((app) => app.desktop);

// Two placements match when every icon has the same place and the same offset
// from its default place. The offset changes on its own when the layout moves
// the default column, for example across the 700 px breakpoint.
function samePlacements(a, b) {
  const ids = Object.keys(a);
  if (ids.length !== Object.keys(b).length) return false;
  const near = (p, q) => Math.abs(p - q) < 0.01;
  return ids.every(
    (id) =>
      b[id] &&
      near(a[id].x, b[id].x) &&
      near(a[id].y, b[id].y) &&
      near(a[id].dx, b[id].dx) &&
      near(a[id].dy, b[id].dy)
  );
}

// Where each icon is drawn now, in desktop order, relative to the icon area.
function shownPlaces(iconsEl) {
  const bounds = iconsEl.getBoundingClientRect();
  return [...iconsEl.querySelectorAll('.icon')].map((icon) => {
    const rect = icon.getBoundingClientRect();
    return { id: icon.id, x: rect.left - bounds.left, y: rect.top - bounds.top };
  });
}

// The default places, the cells of the default column flow, given to the
// icons in label order. Line Up keeps each icon on its exact cell.
function placesByName(iconsEl, placements) {
  const defaults = shownPlaces(iconsEl).map((place) => {
    const shown = placements[place.id];
    return { x: place.x - (shown?.dx ?? 0), y: place.y - (shown?.dy ?? 0) };
  });
  const byName = [...desktopApps].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })
  );
  return byName.map((app, index) => ({ id: app.desktop, ...defaults[index] }));
}

// Snap the given places to the measured icon grid, through the store.
function lineUpIcons(iconsEl, places) {
  const cell = iconsEl.querySelector('.icon')?.getBoundingClientRect();
  const bounds = iconsEl.getBoundingClientRect();
  const style = getComputedStyle(iconsEl);
  WindoesApp.state.dispatch({
    type: 'DESKTOP_ICONS_LINE_UP',
    grid: {
      width: bounds.width,
      height: bounds.height,
      originX: parseFloat(style.paddingLeft) || 0,
      originY: parseFloat(style.paddingTop) || 0,
      cellWidth: cell?.width ?? 0,
      cellHeight: cell?.height ?? 0,
      icons: places,
    },
  });
}

// Whether the Recycle Bin holds items, read at start and after each send,
// restore and empty. A failed read keeps the last answer.
function useRecycleBinFull() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    let current = true;
    function update() {
      recycleBin
        .list()
        .then((items) => {
          if (current) setFull(items.length > 0);
        })
        .catch(() => {});
    }
    update();
    const unsubscribe = recycleBin.subscribe(update);
    return () => {
      current = false;
      unsubscribe();
    };
  }, []);
  return full;
}

/**
 * The desktop, its background and its icons. Icon positions, the selected
 * icon and the background come from the `desktop` store slice; this component
 * measures the default layout and draws each icon where its saved position
 * puts it.
 */
export default function Desktop({ onOpenMenu }) {
  const bootDone = WindoesApp.state.use((s) => s.boot.done);
  const iconPositions = WindoesApp.state.use((s) => s.desktop.positions);
  const selectedId = WindoesApp.state.use((s) => s.desktop.selectedId);
  const background = WindoesApp.state.use((s) => s.desktop.background);
  const recycleBinFull = useRecycleBinFull();
  const iconsRef = useRef(null);
  // Pointer bookkeeping for the drag in progress.
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [draggingId, setDraggingId] = useState(null);
  const longPressHandlers = useLongPressContextMenu();
  const [areaSize, setAreaSize] = useState(null);
  // Where each icon is drawn, by id: `x`/`y` from the icon area's corner and
  // `dx`/`dy`, the translate away from its default place.
  const [placements, setPlacements] = useState({});
  // The placements the menu commands read; their listener outlives a render.
  const placementsRef = useRef(placements);

  useLayoutEffect(() => {
    placementsRef.current = placements;
  }, [placements]);

  useEffect(() => {
    // Render the new placement before the browser paints the resized area,
    // so icons never show a frame at their default place.
    const observer = new ResizeObserver(([entry]) => {
      flushSync(() => {
        setAreaSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      });
    });
    observer.observe(iconsRef.current);
    return () => observer.disconnect();
  }, []);

  // Clamp every icon into the icon area and move an icon that covers an
  // earlier one to the first free cell. While a drag runs, only the dragged
  // icon moves, and it may cover others.
  useLayoutEffect(() => {
    const iconsEl = iconsRef.current;
    if (!iconsEl || !areaSize) return;
    const bounds = iconsEl.getBoundingClientRect();
    const occupied = [];
    const next = {};
    for (const icon of iconsEl.querySelectorAll('.icon')) {
      const shown = placements[icon.id];
      if (draggingId && icon.id !== draggingId && shown) {
        next[icon.id] = shown;
        occupied.push(shown);
        continue;
      }
      const current = icon.getBoundingClientRect();
      const baseX = current.left - bounds.left - (shown?.dx ?? 0);
      const baseY = current.top - bounds.top - (shown?.dy ?? 0);
      const saved = iconPositions[icon.id];
      let x = Math.max(0, Math.min(saved?.x ?? baseX, bounds.width - current.width));
      let y = Math.max(0, Math.min(saved?.y ?? baseY, bounds.height - current.height));
      const overlaps = (left, top) =>
        occupied.some(
          (rect) =>
            left < rect.x + current.width &&
            left + current.width > rect.x &&
            top < rect.y + current.height &&
            top + current.height > rect.y
        );
      if (icon.id !== draggingId && current.width && current.height && overlaps(x, y)) {
        let found = false;
        for (let left = 0; left + current.width <= bounds.width && !found; left += current.width) {
          for (let top = 0; top + current.height <= bounds.height; top += current.height) {
            if (!overlaps(left, top)) {
              x = left;
              y = top;
              found = true;
              break;
            }
          }
        }
      }
      next[icon.id] = { x, y, dx: x - baseX, dy: y - baseY };
      occupied.push({ x, y });
    }
    if (!samePlacements(next, placements)) setPlacements(next);
  }, [iconPositions, areaSize, draggingId, placements]);

  useEffect(() => {
    // Line Up Icons and Arrange Icons by Name come from the desktop context
    // menu; both need the measured grid.
    return WindoesApp.events.desktopIconInteraction.subscribe((command) => {
      const iconsEl = iconsRef.current;
      if (command?.type === 'lineup') lineUpIcons(iconsEl, shownPlaces(iconsEl));
      else if (command?.type === 'arrange-name') {
        lineUpIcons(iconsEl, placesByName(iconsEl, placementsRef.current));
      }
    });
  }, []);

  function onPointerDown(event) {
    const icon = event.target.closest('.icon');
    if (!icon || !event.isPrimary || event.button !== 0) return;
    suppressClickRef.current = false;
    const bounds = iconsRef.current.getBoundingClientRect();
    const rect = icon.getBoundingClientRect();
    dragRef.current = {
      iconId: icon.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: rect.left - bounds.left,
      y: rect.top - bounds.top,
      moved: false,
    };
    icon.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    setDraggingId(drag.iconId);
    WindoesApp.state.dispatch({
      type: 'DESKTOP_ICON_MOVE',
      id: drag.iconId,
      x: drag.x + dx,
      y: drag.y + dy,
    });
  }

  function onPointerEnd(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;
    // Keep the clamped place the icon was dropped at.
    const dropped = placements[drag.iconId];
    WindoesApp.state.dispatch({
      type: 'DESKTOP_ICON_MOVE',
      id: drag.iconId,
      x: dropped.x,
      y: dropped.y,
    });
    suppressClickRef.current = true;
    setDraggingId(null);
  }

  // The click that ends a drag neither selects nor opens the icon.
  function preventDragClick(event) {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function onIconClick(app) {
    WindoesApp.state.dispatch({ type: 'DESKTOP_ICON_SELECT', id: app.desktop });
    if (isTouchDevice) launchApp(app.id);
  }

  function onDesktopClick(event) {
    if (event.target === event.currentTarget || event.target === iconsRef.current) {
      WindoesApp.state.dispatch({ type: 'DESKTOP_ICON_SELECT', id: null });
    }
  }

  function openMenu(event) {
    if (event.target.closest('.window') || event.target.closest('.icon')) return;
    event.preventDefault();
    onOpenMenu({ x: event.clientX, y: event.clientY });
  }

  return (
    <div
      className="desktop"
      id="theDesktop"
      style={{ display: bootDone ? '' : 'none' }}
      onClick={onDesktopClick}
      onContextMenu={openMenu}
      {...longPressHandlers}
    >
      <DesktopPattern pattern={background.pattern} />
      <DesktopWallpaper wallpaper={background.wallpaper} display={background.display} />
      <div
        className="desktop-icons"
        id="desktopIcons"
        ref={iconsRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={preventDragClick}
      >
        {desktopApps.map((app) => {
          const placement = placements[app.desktop];
          return (
            <div
              key={app.id}
              className={`icon${selectedId === app.desktop ? ' selected' : ''}`}
              id={app.desktop}
              style={
                placement ? { transform: `translate(${placement.dx}px, ${placement.dy}px)` } : null
              }
              onClick={() => onIconClick(app)}
              onDoubleClick={isTouchDevice ? undefined : () => launchApp(app.id)}
            >
              <div
                className="icon-graphic"
                style={appIconStyle(app.id, 'large', app.id === 'recycleBin' && recycleBinFull)}
                aria-hidden={true}
              ></div>
              <span className="icon-label">{app.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
