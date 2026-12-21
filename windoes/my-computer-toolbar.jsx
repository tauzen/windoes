import { useSyncExternalStore } from 'react';
import WindoesApp from './app-state.js';
import {
  deletablePath,
  getExplorerViewState,
  goBack,
  goForward,
  goUp,
  getNavigationViewState,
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

  // The same command as the folder view's right-click Delete.
  function deleteSelected() {
    WindoesApp.events.explorerInteraction.emit({ type: 'delete', selectedPath: deletePath });
  }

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
            onClick={deleteSelected}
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
      <div className="address-row">
        <div className="toolbar-grip"></div>
        <label htmlFor="explorerAddress">Address</label>
        <div className="address-input-wrap">
          <span
            className={`address-icon ${navigationViewState.addressIcon}`}
            aria-hidden="true"
          ></span>
          <input
            id="explorerAddress"
            value={navigationViewState.address}
            aria-label="Address bar"
            readOnly
          />
        </div>
      </div>
    </>
  );
}
