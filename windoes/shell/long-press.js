import { useState } from 'react';

// A still finger held this long opens the right-click menu under it.
const LONG_PRESS_MS = 500;
// A finger that moves farther than this scrolls or drags instead.
const TOUCH_MOVE_CANCEL_PX = 10;

// Touch starts an inner surface already watches. Surfaces nest (a folder view
// in a window on the desktop); the innermost one owns the press, so one press
// sends one right-click.
const claimedTouchStarts = new WeakSet();

/**
 * Touch handlers that make a long press act as a right-click: after
 * `LONG_PRESS_MS` with the finger still, a `contextmenu` event goes to the
 * touched element at the finger, so the surface's own right-click handler
 * opens its menu. Spread the result on the surface element as React props, or
 * add each one as a native listener (`onTouchStart` for `touchstart`) where
 * the surface holds DOM that another React root draws.
 */
export function useLongPressContextMenu() {
  // The handlers keep the press in a closure, so one set lasts the
  // component's life and native listeners can bind it once.
  const [handlers] = useState(createLongPressHandlers);
  return handlers;
}

function createLongPressHandlers() {
  let touchState = null;

  function clearTouchState() {
    if (!touchState) return;
    clearTimeout(touchState.timer);
    touchState = null;
  }

  function onTouchStart(event) {
    clearTouchState();
    const touchStart = event.nativeEvent ?? event;
    if (event.touches.length > 1 || claimedTouchStarts.has(touchStart)) return;
    claimedTouchStarts.add(touchStart);

    const touch = event.touches[0];
    const target = event.target;
    const state = {
      x: touch.clientX,
      y: touch.clientY,
      longPressFired: false,
      timer: setTimeout(() => {
        if (touchState !== state) return;
        state.longPressFired = true;
        target.dispatchEvent(
          new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            composed: true,
            view: window,
            button: 2,
            buttons: 0,
            clientX: state.x,
            clientY: state.y,
            screenX: touch.screenX,
            screenY: touch.screenY,
          })
        );
        if (navigator.vibrate) navigator.vibrate(50);
      }, LONG_PRESS_MS),
    };
    touchState = state;
  }

  function onTouchMove(event) {
    if (!touchState) return;
    const touch = event.touches[0];
    const dx = touch.clientX - touchState.x;
    const dy = touch.clientY - touchState.y;
    if (Math.hypot(dx, dy) > TOUCH_MOVE_CANCEL_PX) clearTouchState();
  }

  function onTouchEnd(event) {
    const pressed = touchState;
    if (!pressed) return;
    clearTouchState();
    // The click the browser makes from the lifted finger would close the
    // freshly opened menu or open the item under it.
    if (pressed.longPressFired && event.cancelable) event.preventDefault();
  }

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel: clearTouchState,
  };
}
