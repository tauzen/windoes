import { createListenerSet } from './listener-set.mjs';

function createExplorerNavigation() {
  let currentPath = null;
  let historyStack = [];
  let historyIndex = -1;
  // Every folder this window has shown, newest first, each once. Back and
  // Forward do not trim it, so it keeps folders the history stack has dropped.
  let visited = [];
  const listenerSet = createListenerSet();

  function emitChange() {
    if (visited[0] !== currentPath) {
      visited = [currentPath, ...visited.filter((path) => path !== currentPath)];
    }
    listenerSet.emit();
  }

  function navigateTo(path, addToHistory = true) {
    if (addToHistory) {
      if (historyIndex < historyStack.length - 1) {
        historyStack = historyStack.slice(0, historyIndex + 1);
      }
      historyStack.push(path);
      historyIndex = historyStack.length - 1;
    }

    currentPath = path;
    emitChange();
    return currentPath;
  }

  function goBack() {
    if (historyIndex <= 0) return currentPath;

    historyIndex -= 1;
    currentPath = historyStack[historyIndex];
    emitChange();
    return currentPath;
  }

  function goForward() {
    if (historyIndex >= historyStack.length - 1) return currentPath;

    historyIndex += 1;
    currentPath = historyStack[historyIndex];
    emitChange();
    return currentPath;
  }

  function goUp() {
    if (currentPath === null) return currentPath;

    const slashCount = (currentPath.match(/\//g) || []).length;
    if (slashCount <= 1) {
      return navigateTo(null);
    }

    const parent = currentPath.slice(0, currentPath.lastIndexOf('/'));
    return navigateTo(parent || '/');
  }

  function reset() {
    currentPath = null;
    historyStack = [];
    historyIndex = -1;
    visited = [];
    emitChange();
  }

  function getState() {
    return {
      path: currentPath,
      canGoBack: historyIndex > 0,
      canGoForward: historyIndex < historyStack.length - 1,
      visited,
    };
  }

  function subscribe(listener) {
    return listenerSet.subscribe(listener);
  }

  return {
    navigateTo,
    goBack,
    goForward,
    goUp,
    reset,
    getState,
    subscribe,
  };
}

export { createExplorerNavigation };
