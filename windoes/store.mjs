import { initialState, reduce } from './app-state-reducer.mjs';

/** @typedef {typeof initialState} State */
/** @typedef {import('./app-state-reducer.mjs').WindoesAction} Action */

// The shell state store: the reducer plus change listeners. `app-state.ts`
// makes the one shell store; node tests make their own.
export function createStore() {
  /** @type {State} */
  let state = initialState;
  /** @type {Set<() => void>} */
  const listeners = new Set();

  return {
    get: () => state,
    /** @param {Action} action */
    dispatch(action) {
      const next = reduce(state, action);
      if (next === state) return;
      state = next;
      for (const listener of listeners) listener();
    },
    /** @param {() => void} listener */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
