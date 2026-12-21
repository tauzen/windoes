// ══════════════════════════════════════════════
// Shared Application State & Namespace
// ══════════════════════════════════════════════
import { useSyncExternalStore } from 'react';
import defaultConfig from './simulator.config.js';
import { createStore } from './store.mjs';
import { createListenerSet } from './listener-set.mjs';

type State = ReturnType<typeof store.get>;

declare global {
  interface Window {
    WIN_ME_SIMULATOR_CONFIG?: Partial<typeof defaultConfig>;
    WindoesApp: typeof WindoesApp;
  }
}

// Allow runtime config override (used by tests via addInitScript)
const runtimeOverride = window.WIN_ME_SIMULATOR_CONFIG;
const config = runtimeOverride ? { ...defaultConfig, ...runtimeOverride } : defaultConfig;

const store = createStore();

function useWindoesState<T = State>(selector: (state: State) => T = (s) => s as T) {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.get()),
    () => selector(store.get())
  );
}

const WindoesApp = {
  // ── shared config ──────────────────────────
  config,

  // Canonical shell state store.
  // Allowed imperative API long-term: get/dispatch/subscribe/use
  state: {
    get: store.get,
    subscribe: store.subscribe,
    dispatch: store.dispatch,
    use: useWindoesState,
  },

  // Typed listener sets for imperative one-shot interactions.
  events: {
    windowInteraction: createListenerSet(),
    explorerInteraction: createListenerSet(),
    notepadInteraction: createListenerSet(),
    desktopIconInteraction: createListenerSet(),
  },

  // ── sound API (filled by sound.js) ────────
  sound: {},

  // ── runtime service APIs (filled by feature modules) ────────
  open: {},
  runDialog: {},
  browser: {},
  fileChooser: {},
};

// Keep on window for iframe communication
window.WindoesApp = WindoesApp;

export default WindoesApp;
