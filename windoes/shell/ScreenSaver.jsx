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
 *
 * @param {{ cell: number }} props - `cell`: the pipe grid cell in pixels.
 */
export function PipesCanvas({ cell }) {
  const canvasRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    const pipes = createPipes(canvas, { cell });
    const intervalId = window.setInterval(pipes.step, STEP_MS);
    return () => window.clearInterval(intervalId);
  }, [cell]);

  return <canvas ref={canvasRef} className="pipes" />;
}

export default function ScreenSaver() {
  const ready = WindoesApp.state.use((s) => s.boot.done);
  const choice = WindoesApp.state.use((s) => s.screenSaver.choice);
  const running = WindoesApp.state.use((s) => s.screenSaver.running);
  // The last mouse position seen, so that the move a browser reports when the
  // screensaver appears under a still mouse does not end it.
  const pointerRef = useRef(/** @type {string | null} */ (null));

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
    return watchInput((event) => {
      if (event.type === 'mousemove') {
        const point = screenPoint(/** @type {MouseEvent} */ (event));
        const still = pointerRef.current === null || pointerRef.current === point;
        pointerRef.current = point;
        if (still) return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_STOP' });
    });
  }, [running]);

  if (!running) return null;
  return <ScreenSaverCover />;
}

// The full-screen cover. It takes keyboard focus while it shows, so keys come
// to the shell even when an app frame had focus, and gives focus back to the
// element that had it.
function ScreenSaverCover() {
  const coverRef = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    const previous = /** @type {HTMLElement | null} */ (document.activeElement);
    coverRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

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
