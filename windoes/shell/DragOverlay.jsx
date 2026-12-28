import WindoesApp from '../app-state.js';

/**
 * Covers the whole screen while a window drag moves (`drag.overlay`), so an
 * app frame under the pointer cannot take the move events.
 */
export default function DragOverlay() {
  const active = WindoesApp.state.use((s) => s.drag.overlay);
  return <div id="dragOverlay" className={active ? 'active' : undefined}></div>;
}
