// ══════════════════════════════════════════════
// Window Dragging
// ══════════════════════════════════════════════
import WindoesApp from './app-state.js';
import { DRAG_MIN_VISIBLE_PX } from './constants.js';

function hideDragOverlay() {
  WindoesApp.state.dispatch({ type: 'DRAG_OVERLAY_HIDE' });
}

export function makeDraggable(titlebarEl, windowEl) {
  let isDragging = false;
  let startX;
  let startY;
  let origLeft;
  let origTop;
  let maxTop;

  if (!titlebarEl || !windowEl) {
    return () => {};
  }

  function pointerDown(e) {
    // Ignore control-button clicks
    if (e.target.closest('.ctrl-btn')) return;
    const sourceId = windowEl.dataset.windowId || windowEl.id;
    // Don't drag maximized windows
    if (WindoesApp.state.get().windows.byId[sourceId]?.maximized) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    isDragging = true;
    startX = clientX;
    startY = clientY;

    const rect = windowEl.getBoundingClientRect();
    origLeft = rect.left;
    origTop = rect.top;

    // Lowest top that keeps the whole title bar above the taskbar, which
    // sits on the bottom edge, --taskbar-height tall.
    const taskbarHeight = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--taskbar-height')
    );
    const taskbarTop = window.innerHeight - taskbarHeight;
    maxTop = taskbarTop - (titlebarEl.getBoundingClientRect().bottom - rect.top);

    window.WindoesApp?.WindowManager?.bringToFront?.(sourceId);
    // The overlay waits for the first move: shown on the press, it would take
    // the release, so a click or double-click would miss the title bar.

    e.preventDefault();
  }

  function pointerMove(e) {
    if (!isDragging) return;
    // Over the whole screen while moving, so a frame under the pointer
    // cannot take the move events.
    WindoesApp.state.dispatch({ type: 'DRAG_OVERLAY_SHOW' });

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const dx = clientX - startX;
    const dy = clientY - startY;

    let newLeft = origLeft + dx;
    let newTop = origTop + dy;

    // Keep the window reachable
    newLeft = Math.max(
      -windowEl.offsetWidth + DRAG_MIN_VISIBLE_PX,
      Math.min(newLeft, window.innerWidth - DRAG_MIN_VISIBLE_PX)
    );
    newTop = Math.max(0, Math.min(newTop, maxTop));

    windowEl.style.left = `${newLeft}px`;
    windowEl.style.top = `${newTop}px`;
  }

  function pointerUp() {
    if (!isDragging) return;
    isDragging = false;
    hideDragOverlay();
  }

  // Mouse events
  titlebarEl.addEventListener('mousedown', pointerDown);
  document.addEventListener('mousemove', pointerMove);
  document.addEventListener('mouseup', pointerUp);

  // Touch events
  titlebarEl.addEventListener('touchstart', pointerDown, { passive: false });
  document.addEventListener('touchmove', pointerMove, { passive: false });
  document.addEventListener('touchend', pointerUp);
  document.addEventListener('touchcancel', pointerUp);

  return () => {
    titlebarEl.removeEventListener('mousedown', pointerDown);
    document.removeEventListener('mousemove', pointerMove);
    document.removeEventListener('mouseup', pointerUp);

    titlebarEl.removeEventListener('touchstart', pointerDown);
    document.removeEventListener('touchmove', pointerMove);
    document.removeEventListener('touchend', pointerUp);
    document.removeEventListener('touchcancel', pointerUp);

    isDragging = false;
    hideDragOverlay();
  };
}
