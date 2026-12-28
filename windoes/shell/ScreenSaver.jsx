import { useEffect, useLayoutEffect, useRef } from 'react';
import WindoesApp from '../app-state.js';
import { createPipes } from '../pipes.mjs';

// The screensaver. After the chosen number of idle minutes with no mouse or
// key input, `screenSaver.running` covers the whole screen with Pipes; any
// mouse move, click, wheel or key ends it. The input that ends it goes no
// further, so the windows and focus stay as they were.
//
// Input inside an app frame counts too. Same-origin frames are listened to
// directly; a sandboxed app (an opaque origin) reports its input with a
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
 * Call `handler` for each mouse and key input on the shell page and in every
 * same-origin frame on it, before the page sees it. Returns the unsubscribe.
 * Input in an embedded app's frame never reaches the shell window, so each
 * frame is listened to as well, again after each load.
 *
 * @param {(event: Event) => void} handler
 */
function watchInput(handler) {
  /** @type {Set<Window>} */
  const windows = new Set();
  const listen = (/** @type {Window | null} */ win) => {
    if (!win) return;
    try {
      INPUT_EVENTS.forEach((type) =>
        win.addEventListener(type, handler, { capture: true, passive: false })
      );
      windows.add(win);
    } catch {
      // A cross-origin frame (a web page in Internet Explorer) cannot be watched.
    }
  };
  const listenFrames = () =>
    document.querySelectorAll('iframe').forEach((f) => listen(f.contentWindow));
  const onLoad = (/** @type {Event} */ event) => {
    if (event.target instanceof HTMLIFrameElement) listen(event.target.contentWindow);
  };
  listen(window);
  listenFrames();
  document.addEventListener('load', onLoad, true);
  return () => {
    document.removeEventListener('load', onLoad, true);
    windows.forEach((win) => {
      try {
        INPUT_EVENTS.forEach((type) => win.removeEventListener(type, handler, { capture: true }));
      } catch {
        // The frame went cross-origin since; its listeners went with its page.
      }
    });
  };
}

/** Where a mouse event happened on the screen, the same in every frame. */
function screenPoint(/** @type {MouseEvent} */ event) {
  return `${event.screenX},${event.screenY}`;
}

/**
 * Call `handler` for each `windoes-activity` message from an app frame on the
 * page. A sandboxed app frame has an opaque origin ("null"); a message from
 * anything else is ignored. Returns the unsubscribe.
 *
 * @param {() => void} handler
 */
function watchAppActivity(handler) {
  const onMessage = (/** @type {MessageEvent} */ event) => {
    if (event.data?.type !== 'windoes-activity' || event.origin !== 'null') return;
    const fromFrame = [...document.querySelectorAll('iframe')].some(
      (frame) => frame.contentWindow === event.source
    );
    if (fromFrame) handler();
  };
  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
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

export default function ScreenSaver() {
  const ready = WindoesApp.state.use((s) => s.boot.done);
  const choice = WindoesApp.state.use((s) => s.screenSaver.choice);
  const running = WindoesApp.state.use((s) => s.screenSaver.running);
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
    const restoreFocus = () => {
      const previous = previousFocusRef.current;
      previousFocusRef.current = null;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
    return watchInput((event) => {
      if (event.type === 'mousemove') {
        const mouse = /** @type {MouseEvent} */ (event);
        const point = screenPoint(mouse);
        // Without a position seen before, a real move still has a distance.
        const still =
          pointerRef.current === null
            ? mouse.movementX === 0 && mouse.movementY === 0
            : pointerRef.current === point;
        pointerRef.current = point;
        if (still) return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_STOP' });
      // A held wake key repeats: focus goes back only once it is released, so
      // neither its repeats nor its release reach the window or app.
      if (event.type === 'keydown') {
        swallowKeyUntilRelease(/** @type {KeyboardEvent} */ (event).code, restoreFocus);
      } else {
        restoreFocus();
      }
    });
  }, [running]);

  if (!running) return null;
  return <ScreenSaverCover previousFocusRef={previousFocusRef} />;
}

// The full-screen cover. It takes keyboard focus while it shows, so keys come
// to the shell even when an app frame had focus. The element that had focus
// goes in `previousFocusRef`; the screensaver gives focus back when it ends.
function ScreenSaverCover({ previousFocusRef }) {
  const coverRef = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    previousFocusRef.current = /** @type {HTMLElement | null} */ (document.activeElement);
    coverRef.current?.focus({ preventScroll: true });
  }, [previousFocusRef]);

  return (
    <div
      ref={coverRef}
      className="screen-saver"
      id="screenSaver"
      role="img"
      aria-label="Screen saver"
      tabIndex={-1}
    >
      <PipesCanvas cell={SCREEN_CELL} />
    </div>
  );
}
