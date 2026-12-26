import { initialState, reduce } from './app-state-reducer.mjs';
import { createListenerSet } from './listener-set.mjs';

/** @typedef {typeof initialState} State */
/** @typedef {import('./app-state-reducer.mjs').WindoesAction} Action */

// The shell state store: the reducer plus change listeners. `app-state.ts`
// makes the one shell store; node tests make their own.
export function createStore() {
  /** @type {State} */
  let state = initialState;
  const listeners = createListenerSet();

  return {
    get: () => state,
    /** @param {Action} action */
    dispatch(action) {
      const next = reduce(state, action);
      if (next === state) return;
      state = next;
      listeners.emit();
    },
    subscribe: listeners.subscribe,
  };
}
