import { useSyncExternalStore } from 'react';
import WindoesApp from './app-state.js';
import {
  activateExplorerItem,
  getExplorerViewState,
  openExplorerContextMenu,
  subscribeExplorerView,
} from './fs-explorer.jsx';
import { useLongPressContextMenu } from './shell/long-press.js';

function useExplorerViewState() {
  return useSyncExternalStore(subscribeExplorerView, getExplorerViewState, getExplorerViewState);
}

export function MyComputerView() {
  const explorerView = useExplorerViewState();
  const longPressHandlers = useLongPressContextMenu();
  const selectedItemKey = WindoesApp.state.use((s) => s.explorer.selectedItemKey);

  if (!explorerView.items.length) {
    return (
      <div
        className="folder-view explorer-folder-view"
        onContextMenu={openExplorerContextMenu}
        {...longPressHandlers}
      >
        <div className="explorer-empty">This folder is empty.</div>
      </div>
    );
  }

  // Clicking empty space in the view clears the selection, as on the desktop.
  function onViewClick(event) {
    if (event.target === event.currentTarget) {
      WindoesApp.state.dispatch({ type: 'EXPLORER_ITEM_SELECT', key: null });
    }
  }

  return (
    <div
      className="folder-view explorer-folder-view"
      onClick={onViewClick}
      onContextMenu={openExplorerContextMenu}
      {...longPressHandlers}
    >
      {explorerView.items.map((item) => (
        <div
          key={item.key}
          className={`folder-item${selectedItemKey === item.key ? ' selected' : ''}`}
          data-key={item.key}
          data-path={item.path || ''}
          data-type={item.type}
          onClick={() => WindoesApp.state.dispatch({ type: 'EXPLORER_ITEM_SELECT', key: item.key })}
          onDoubleClick={() => activateExplorerItem(item)}
        >
          <div className={`icon-graphic folder-item-icon ${item.icon}`}></div>
          <span className="icon-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function MyComputerStatusLeft() {
  const explorerView = useExplorerViewState();
  return <span className="status-left explorer-status-left">{explorerView.statusText}</span>;
}

export function MyComputerTitleText() {
  const explorerView = useExplorerViewState();
  return <>{explorerView.title}</>;
}
