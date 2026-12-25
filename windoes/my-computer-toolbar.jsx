import { useMemo, useSyncExternalStore } from 'react';
import WindoesApp from './app-state.js';
import AddressBar from './shell/AddressBar.jsx';
import ToolbarButton from './shell/ToolbarButton.jsx';
import {
  deletablePath,
  deleteSelection,
  displayPath,
  getExplorerViewState,
  goBack,
  goForward,
  goUp,
  getNavigationViewState,
  navigateTo,
  subscribeExplorerView,
  subscribeNavigationView,
} from './fs-explorer.jsx';

export default function MyComputerToolbar() {
  const navigationViewState = useSyncExternalStore(
    subscribeNavigationView,
    getNavigationViewState,
    getNavigationViewState
  );
  const explorerView = useSyncExternalStore(
    subscribeExplorerView,
    getExplorerViewState,
    getExplorerViewState
  );
  const selectedItemKey = WindoesApp.state.use((s) => s.explorer.selectedItemKey);
  const deletePath = deletablePath(explorerView, selectedItemKey);
  // The drop list of the address combo: the folders this window has shown.
  const visitedEntries = useMemo(
    () => navigationViewState.visited.map((path) => ({ value: path, label: displayPath(path) })),
    [navigationViewState.visited]
  );

  return (
    <>
      <div className="toolbar-band">
        <div className="toolbar explorer-toolbar">
          <div className="toolbar-grip"></div>
          <ToolbarButton
            id="explorerBackBtn"
            icon="back"
            label="Back"
            disabled={!navigationViewState.canGoBack}
            onClick={goBack}
          />
          <ToolbarButton
            id="explorerForwardBtn"
            icon="forward"
            label="Forward"
            disabled={!navigationViewState.canGoForward}
            onClick={goForward}
          />
          <ToolbarButton id="explorerUpBtn" icon="up" label="Up" onClick={goUp} />
          <div className="tb-sep"></div>
          <ToolbarButton id="explorerCutBtn" icon="cut" label="Cut" disabled />
          <ToolbarButton id="explorerCopyBtn" icon="copy" label="Copy" disabled />
          <ToolbarButton id="explorerPasteBtn" icon="paste" label="Paste" disabled />
          <ToolbarButton id="explorerUndoBtn" icon="undo" label="Undo" disabled />
          <div className="tb-sep"></div>
          <ToolbarButton
            id="explorerDeleteBtn"
            icon="delete"
            label="Delete"
            disabled={!deletePath}
            onClick={deleteSelection}
          />
          <ToolbarButton id="explorerPropertiesBtn" icon="properties" label="Properties" disabled />
          <ToolbarButton id="explorerViewsBtn" icon="views" label="Views" disabled drop />
        </div>
        {/* Explorer's brand box shows the still flag; only Internet Explorer animates it. */}
        <div className="brand-box" aria-hidden="true" />
      </div>
      <AddressBar
        inputId="explorerAddress"
        dropId="explorerAddressDropBtn"
        listId="explorerAddressHistoryList"
        icon={navigationViewState.addressIcon}
        entries={visitedEntries}
        onChoose={navigateTo}
        fieldProps={{ value: navigationViewState.address, readOnly: true }}
      />
    </>
  );
}
