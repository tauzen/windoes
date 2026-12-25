import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// The Windows 98 tooltip: a pale-yellow info-window box with a black border.
// It shows after the pointer rests on its anchor for SHOW_DELAY_MS, below the
// pointer (above it when there is no room below), and hides when the pointer
// leaves, a button or key is pressed, or after HIDE_AFTER_MS. It does not show
// again until the pointer leaves and returns. Anchors never overlap, so the
// pointer rests on one at a time and only one tooltip can show.

// Windows 98 timings: the initial delay is the double-click time, and a tip
// pops down after ten times that.
const SHOW_DELAY_MS = 500;
const HIDE_AFTER_MS = 5000;
// The box sits a cursor's height below the pointer.
const CURSOR_HEIGHT = 20;
const ABOVE_GAP = 5;

// Whole CSS pixels, as mouse events report them; pointer events may be fractional.
function pointAt(event) {
  return { x: Math.floor(event.clientX), y: Math.floor(event.clientY) };
}

/**
 * Shows `text` as a Windows 98 tooltip for the element in `anchor` (a ref).
 * Renders the box on `document.body` so no window or taskbar stacking context
 * puts it underneath.
 */
export default function Tooltip({ anchor, text, id }) {
  const [tip, setTip] = useState(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const el = anchor.current;
    if (!el || !text) return undefined;
    let showTimer = 0;
    let hideTimer = 0;
    let pointer = null;
    let blocked = false;
    let shown = false;

    function hide() {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      showTimer = 0;
      if (shown) {
        shown = false;
        document.removeEventListener('pointerdown', dismiss, true);
        document.removeEventListener('keydown', dismiss, true);
        document.removeEventListener('wheel', dismiss, true);
        setTip(null);
      }
    }
    function dismiss() {
      blocked = true;
      hide();
    }
    function show() {
      showTimer = 0;
      shown = true;
      document.addEventListener('pointerdown', dismiss, true);
      document.addEventListener('keydown', dismiss, true);
      document.addEventListener('wheel', dismiss, true);
      hideTimer = window.setTimeout(hide, HIDE_AFTER_MS);
      setTip({ x: pointer.x, y: pointer.y, left: pointer.x, top: pointer.y + CURSOR_HEIGHT });
    }
    function onEnter(event) {
      if (event.pointerType === 'touch') return;
      pointer = pointAt(event);
      blocked = false;
      if (!shown && !showTimer) showTimer = window.setTimeout(show, SHOW_DELAY_MS);
    }
    function onMove(event) {
      pointer = pointAt(event);
      if (!shown && !showTimer && !blocked && event.pointerType !== 'touch') {
        showTimer = window.setTimeout(show, SHOW_DELAY_MS);
      }
    }
    function onLeave() {
      blocked = false;
      hide();
    }

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', dismiss);
    return () => {
      hide();
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', dismiss);
    };
  }, [anchor, text]);

  // Keep the whole box on screen: flip above the pointer at the bottom edge
  // and slide left at the right edge.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!tip || !box) return;
    const { offsetWidth: width, offsetHeight: height } = box;
    const top =
      tip.y + CURSOR_HEIGHT + height > window.innerHeight
        ? Math.max(0, tip.y - height - ABOVE_GAP)
        : tip.y + CURSOR_HEIGHT;
    const left = Math.max(0, Math.min(tip.x, window.innerWidth - width));
    if (top !== tip.top || left !== tip.left) setTip({ ...tip, top, left });
  }, [tip]);

  if (!tip) return null;
  return createPortal(
    <div
      ref={boxRef}
      className="tooltip"
      role="tooltip"
      {...(id ? { id } : {})}
      style={{ left: tip.left, top: tip.top }}
    >
      {text}
    </div>,
    document.body
  );
}
