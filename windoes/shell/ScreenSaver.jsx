import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import { createPipes } from '../pipes.mjs';

// The screensaver. After the chosen number of idle minutes with no mouse or
// key input, `screenSaver.running` covers the whole screen with Pipes; any
// mouse move, click, wheel or key ends it. The input that ends it goes no
// further, so the windows and focus stay as they were.
//
// Input inside an app frame counts too. No app frame is same-origin with the
// shell, so a sandboxed app (an opaque origin) reports its input with a
// `windoes-activity` message (`public/applications/shared/activity.js`).
// While Pipes runs it holds keyboard focus, so a key pressed in an app ends
// the screensaver in the shell and never reaches the app; focus then goes back
// where it was.

// One Pipes step every STEP_MS.
const STEP_MS = 50;
// The grid cell of the full-screen Pipes, in pixels.
const SCREEN_CELL = 32;

const INPUT_EVENTS = ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'];

/**
 * Call `handler` for each mouse and key input on the shell page, before the
 * page sees it. Returns the unsubscribe.
 *
 * @param {(event: Event) => void} handler
 */
function watchInput(handler) {
  INPUT_EVENTS.forEach((type) =>
    window.addEventListener(type, handler, { capture: true, passive: false })
  );
  return () =>
    INPUT_EVENTS.forEach((type) => window.removeEventListener(type, handler, { capture: true }));
}

/** Where a mouse event happened on the screen, the same in every frame. */
function screenPoint(/** @type {MouseEvent} */ event) {
  return `${event.screenX},${event.screenY}`;
}

/**
 * Call `handler` for each `windoes-activity` message that `appFrameOfMessage`
 * (`app-windows.jsx`) says came from an app frame; a message from anything
 * else is ignored. Returns the unsubscribe.
 *
 * `app-windows.jsx` registers its windows when it loads, after the window
 * manager, so this module cannot import it statically. Call this only after
 * boot, when the shell has loaded it; the import then resolves to that module.
 *
 * @param {() => void} handler
 */
function watchAppActivity(handler) {
  let unwatch = () => {};
  let stopped = false;
  import('../app-windows.jsx').then(({ appFrameOfMessage }) => {
    if (stopped) return;
    const onMessage = (/** @type {MessageEvent} */ event) => {
      if (event.data?.type === 'windoes-activity' && appFrameOfMessage(event)) handler();
    };
    window.addEventListener('message', onMessage);
    unwatch = () => window.removeEventListener('message', onMessage);
  });
  return () => {
    stopped = true;
    unwatch();
  };
}

/**
 * Pipes on a canvas that fills its parent, one canvas pixel per CSS pixel.
 * When the canvas changes size, the drawing starts again at the new size.
 *
 * @param {{ cell: number }} props - `cell`: the pipe grid cell in pixels.
 */
export function PipesCanvas({ cell }) {
  const canvasRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let pipes = /** @type {ReturnType<typeof createPipes> | null} */ (null);
    const fit = () => {
      if (pipes && canvas.width === canvas.clientWidth && canvas.height === canvas.clientHeight)
        return;
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      pipes = createPipes(canvas, { cell });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    const intervalId = window.setInterval(() => pipes?.step(), STEP_MS);
    return () => {
      window.clearInterval(intervalId);
      observer.disconnect();
    };
  }, [cell]);

  return <canvas ref={canvasRef} className="pipes" />;
}

/**
 * Swallow every further keydown, keypress and keyup of the key `code` (its
 * auto-repeat and its release) before the page sees them, then call `done`
 * once it is released or the shell window loses focus.
 *
 * @param {string} code - `KeyboardEvent.code` of the held key.
 * @param {() => void} done
 */
function swallowKeyUntilRelease(code, done) {
  const types = ['keydown', 'keypress', 'keyup'];
  const finish = () => {
    types.forEach((type) => window.removeEventListener(type, onKey, true));
    window.removeEventListener('blur', finish);
    done();
  };
  function onKey(/** @type {KeyboardEvent} */ event) {
    if (event.code !== code) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.type === 'keyup') finish();
  }
  types.forEach((type) => window.addEventListener(type, onKey, true));
  window.addEventListener('blur', finish);
}

// The events a press of a mouse button or a touch brings after it, including
// further presses and the cancel a browser sends when it takes a touch over.
const PRESS_EVENTS = [
  'mousedown',
  'mouseup',
  'pointerdown',
  'pointerup',
  'pointercancel',
  'click',
  'auxclick',
  'dblclick',
  'contextmenu',
  'touchstart',
  'touchend',
  'touchcancel',
];

/**
 * Swallow the rest of the press that woke the screensaver: its release, the
 * click, auxclick or context menu it brings, and any other button or touch
 * pressed meanwhile. Once no mouse button and no touch is held, the events
 * the browser sends for that end (in the same task) are swallowed too; then
 * `done` is called. The cover stays in place until then, so none of them
 * reach a window, the desktop or an app frame.
 *
 * @param {MouseEvent | TouchEvent} wake The `mousedown` or `touchstart` that woke it.
 * @param {() => void} done
 */
function swallowPressUntilRelease(wake, done) {
  let timeoutId = 0;
  // What is held now: the mouse buttons as a `buttons` mask, the touch count.
  let buttons = wake.type === 'mousedown' ? /** @type {MouseEvent} */ (wake).buttons : 0;
  let touches = wake.type === 'touchstart' ? /** @type {TouchEvent} */ (wake).touches.length : 0;
  // A touch keeps its first target, the Pipes canvas, which leaves the page
  // when the press wakes it; that touch's end and cancel then reach only the
  // canvas, not the window.
  const targets = [window, wake.target ?? window];
  const finish = () => {
    window.clearTimeout(timeoutId);
    targets.forEach((target) =>
      PRESS_EVENTS.forEach((type) => target.removeEventListener(type, onPress, { capture: true }))
    );
    window.removeEventListener('blur', finish);
    done();
  };
  function onPress(/** @type {Event} */ event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    // The button mask comes from the pointer events too: cancelling a mouse
    // `pointerdown` here stops the browser sending its `mousedown`.
    const mousePointer =
      event instanceof PointerEvent &&
      event.pointerType === 'mouse' &&
      (event.type === 'pointerdown' || event.type === 'pointerup');
    if (mousePointer || event.type === 'mousedown' || event.type === 'mouseup') {
      buttons = /** @type {MouseEvent} */ (event).buttons;
    } else if (event.type.startsWith('touch')) {
      touches = /** @type {TouchEvent} */ (event).touches.length;
    } else {
      return;
    }
    window.clearTimeout(timeoutId);
    if (buttons === 0 && touches === 0) timeoutId = window.setTimeout(finish, 0);
  }
  targets.forEach((target) =>
    PRESS_EVENTS.forEach((type) =>
      target.addEventListener(type, onPress, { capture: true, passive: false })
    )
  );
  window.addEventListener('blur', finish);
}

// A move this long after the screensaver appears is the user's, even when
// the shell has not yet seen where the pointer is.
const SETTLE_MS = 300;

export default function ScreenSaver() {
  const ready = WindoesApp.state.use((s) => s.boot.done);
  const choice = WindoesApp.state.use((s) => s.screenSaver.choice);
  const running = WindoesApp.state.use((s) => s.screenSaver.running);
  // Pressed to wake: the screensaver stops drawing, but its cover stays until
  // the press is over.
  const [waking, setWaking] = useState(false);
  // The last mouse position seen, so that the move a browser reports when the
  // screensaver appears under a still mouse does not end it.
  const pointerRef = useRef(/** @type {string | null} */ (null));
  // The element that had focus when the screensaver took it.
  const previousFocusRef = useRef(/** @type {HTMLElement | null} */ (null));

  // The idle time: each input starts the wait again.
  useEffect(() => {
    if (!ready || running || choice.saver === 'none') return undefined;
    let timeoutId = 0;
    const wait = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: choice.saver });
      }, choice.wait * 60_000);
    };
    wait();
    const unwatch = watchInput(wait);
    const unwatchApps = watchAppActivity(wait);
    return () => {
      window.clearTimeout(timeoutId);
      unwatch();
      unwatchApps();
    };
  }, [ready, running, choice]);

  useEffect(() => {
    if (!running) {
      return watchInput((event) => {
        if (event.type === 'mousemove')
          pointerRef.current = screenPoint(/** @type {MouseEvent} */ (event));
      });
    }
    const startedAt = performance.now();
    let ending = false;
    const restoreFocus = () => {
      const previous = previousFocusRef.current;
      previousFocusRef.current = null;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
    const stop = () => {
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_STOP' });
      setWaking(false);
      restoreFocus();
    };
    return watchInput((event) => {
      if (ending) return;
      if (event.type === 'mousemove') {
        const mouse = /** @type {MouseEvent} */ (event);
        const point = screenPoint(mouse);
        // Without a position seen before, the browser's own move as the
        // cover appears comes at once; a later move is the user's.
        const still =
          pointerRef.current === null
            ? performance.now() - startedAt < SETTLE_MS
            : pointerRef.current === point;
        pointerRef.current = point;
        if (still) return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      ending = true;
      if (event.type === 'keydown') {
        // A held wake key repeats: the screensaver goes at once, focus comes
        // back once the key is released, so neither its repeats nor its
        // release reach a window or app.
        WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_STOP' });
        swallowKeyUntilRelease(/** @type {KeyboardEvent} */ (event).code, restoreFocus);
      } else if (event.type === 'mousedown' || event.type === 'touchstart') {
        // A press: the pipes go at once, the cover once the press is over.
        setWaking(true);
        swallowPressUntilRelease(/** @type {MouseEvent | TouchEvent} */ (event), stop);
      } else {
        stop();
      }
    });
  }, [running]);

  if (!running) return null;
  return <ScreenSaverCover previousFocusRef={previousFocusRef} waking={waking} />;
}

// The full-screen cover. It takes keyboard focus while it shows, so keys come
// to the shell even when an app frame had focus. The element that had focus
// goes in `previousFocusRef`; the screensaver gives focus back when it ends.
function ScreenSaverCover({ previousFocusRef, waking }) {
  const coverRef = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    previousFocusRef.current = /** @type {HTMLElement | null} */ (document.activeElement);
    coverRef.current?.focus({ preventScroll: true });
  }, [previousFocusRef]);

  return (
    <div
      ref={coverRef}
      className={waking ? 'screen-saver waking' : 'screen-saver'}
      id="screenSaver"
      role="img"
      aria-label="Screen saver"
      tabIndex={-1}
    >
      {!waking && <PipesCanvas cell={SCREEN_CELL} />}
    </div>
  );
}
