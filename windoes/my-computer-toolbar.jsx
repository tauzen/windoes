import { useMemo, useSyncExternalStore } from 'react';
import WindoesApp from './app-state.js';
import AddressBar from './shell/AddressBar.jsx';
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
          <button
            className="tb-btn"
            id="explorerBackBtn"
            disabled={!navigationViewState.canGoBack}
            onClick={goBack}
          >
            <span className="tb-icon tb-icon-back"></span>
            Back
          </button>
          <button
            className="tb-btn"
            id="explorerForwardBtn"
            disabled={!navigationViewState.canGoForward}
            onClick={goForward}
          >
            <span className="tb-icon tb-icon-forward"></span>
            Forward
          </button>
          <button className="tb-btn" id="explorerUpBtn" onClick={goUp}>
            <span className="tb-icon tb-icon-up"></span>
            Up
          </button>
          <div className="tb-sep"></div>
          <button className="tb-btn" id="explorerCutBtn" disabled>
            <span className="tb-icon tb-icon-cut"></span>
            Cut
          </button>
          <button className="tb-btn" id="explorerCopyBtn" disabled>
            <span className="tb-icon tb-icon-copy"></span>
            Copy
          </button>
          <button className="tb-btn" id="explorerPasteBtn" disabled>
            <span className="tb-icon tb-icon-paste"></span>
            Paste
          </button>
          <button className="tb-btn" id="explorerUndoBtn" disabled>
            <span className="tb-icon tb-icon-undo"></span>
            Undo
          </button>
          <div className="tb-sep"></div>
          <button
            className="tb-btn"
            id="explorerDeleteBtn"
            disabled={!deletePath}
            onClick={deleteSelection}
          >
            <span className="tb-icon tb-icon-delete"></span>
            Delete
          </button>
          <button className="tb-btn" id="explorerPropertiesBtn" disabled>
            <span className="tb-icon tb-icon-properties"></span>
            Properties
          </button>
          <button className="tb-btn" id="explorerViewsBtn" disabled>
            <span className="tb-icon-row">
              <span className="tb-icon tb-icon-views"></span>
              <span className="tb-drop-arrow" aria-hidden="true"></span>
            </span>
            Views
          </button>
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
