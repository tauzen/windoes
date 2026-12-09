import { useEffect } from 'react';
import WindoesApp from '../app-state.js';
import { IE_LOADING_INDICATOR_MS } from '../constants.js';

/**
 * Draws the busy cursor from `cursor.busy`. The cursor covers the whole page,
 * portals included, so the class goes on `body`, which React does not render.
 * A shown cursor clears itself after IE_LOADING_INDICATOR_MS; each new
 * BUSY_CURSOR_SHOW restarts that time.
 */
export default function BusyCursor() {
  const busy = WindoesApp.state.use((s) => s.cursor.busy);
  const busyRequest = WindoesApp.state.use((s) => s.cursor.busyRequest);

  useEffect(() => {
    document.body.classList.toggle('busy', busy);
    if (!busy) return undefined;
    const timeoutId = window.setTimeout(() => {
      WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_HIDE' });
    }, IE_LOADING_INDICATOR_MS);
    return () => {
      window.clearTimeout(timeoutId);
      document.body.classList.remove('busy');
    };
  }, [busy, busyRequest]);

  return null;
}
