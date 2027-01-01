import { useMemo } from 'react';
import WindoesApp from './app-state.js';
import AddressBar from './shell/AddressBar.jsx';
import ToolbarButton from './shell/ToolbarButton.jsx';
import {
  addressIconFor,
  deletablePath,
  deleteSelection,
  displayPath,
  goBack,
  goForward,
  goUp,
  navigateTo,
} from './fs-explorer.jsx';

/**
 * The Standard Buttons and Address bands of a Windows 98 folder window. A
 * button without its handler is greyed.
 *
 * @param {object} props
 * @param {string} props.idPrefix - Starts the id of every button and of the address combo.
 * @param {() => void} [props.onBack]
 * @param {() => void} [props.onForward]
 * @param {() => void} [props.onUp]
 * @param {() => void} [props.onDelete]
 * @param {string} props.addressIcon - Class that picks the location's icon.
 * @param {string} props.addressText - The location the address field shows.
 * @param {{ value: unknown, label: string, icon?: string }[]} props.addressEntries - The
 *   address drop list. The entry whose label is `addressText` is the current place: the
 *   list opens on it, and it shows `addressIcon` when it names no icon of its own.
 * @param {(value: unknown) => void} props.onAddressChoose - Opens a chosen place.
 */
export function FolderBands({
  idPrefix,
  onBack,
  onForward,
  onUp,
  onDelete,
  addressIcon,
  addressText,
  addressEntries,
  onAddressChoose,
}) {
  const current = addressEntries.find((entry) => entry.label === addressText);
  const entries = useMemo(
    () =>
      addressEntries.map((entry) =>
        entry === current && !entry.icon ? { ...entry, icon: addressIcon } : entry
      ),
    [addressEntries, current, addressIcon]
  );
  return (
    <>
      <div className="toolbar-band">
        <div className="toolbar explorer-toolbar">
          <div className="toolbar-grip"></div>
          <ToolbarButton
            id={`${idPrefix}BackBtn`}
            icon="back"
            label="Back"
            disabled={!onBack}
            onClick={onBack}
          />
          <ToolbarButton
            id={`${idPrefix}ForwardBtn`}
            icon="forward"
            label="Forward"
            disabled={!onForward}
            onClick={onForward}
          />
          <ToolbarButton
            id={`${idPrefix}UpBtn`}
            icon="up"
            label="Up"
            disabled={!onUp}
            onClick={onUp}
          />
          <div className="tb-sep"></div>
          <ToolbarButton id={`${idPrefix}CutBtn`} icon="cut" label="Cut" disabled />
          <ToolbarButton id={`${idPrefix}CopyBtn`} icon="copy" label="Copy" disabled />
          <ToolbarButton id={`${idPrefix}PasteBtn`} icon="paste" label="Paste" disabled />
          <ToolbarButton id={`${idPrefix}UndoBtn`} icon="undo" label="Undo" disabled />
          <div className="tb-sep"></div>
          <ToolbarButton
            id={`${idPrefix}DeleteBtn`}
            icon="delete"
            label="Delete"
            disabled={!onDelete}
            onClick={onDelete}
          />
          <ToolbarButton
            id={`${idPrefix}PropertiesBtn`}
            icon="properties"
            label="Properties"
            disabled
          />
          <ToolbarButton id={`${idPrefix}ViewsBtn`} icon="views" label="Views" disabled drop />
        </div>
        {/* Explorer's brand box shows the still flag; only Internet Explorer animates it. */}
        <div className="brand-box" aria-hidden="true" />
      </div>
      <AddressBar
        inputId={`${idPrefix}Address`}
        dropId={`${idPrefix}AddressDropBtn`}
        listId={`${idPrefix}AddressHistoryList`}
        icon={addressIcon}
        entries={entries}
        current={current?.value}
        onChoose={onAddressChoose}
        fieldProps={{ value: addressText, readOnly: true }}
      />
    </>
  );
}

export default function MyComputerToolbar() {
  const navigation = WindoesApp.state.use((s) => s.explorer.navigation);
  const explorerView = WindoesApp.state.use((s) => s.explorer.view);
  const selectedItemKey = WindoesApp.state.use((s) => s.explorer.selectedItemKey);
  const deletePath = deletablePath(explorerView, selectedItemKey);
  // The drop list of the address combo: the folders this window has shown.
  const visitedEntries = useMemo(
    () =>
      navigation.visited.map((path) => ({
        value: path,
        label: displayPath(path),
        icon: addressIconFor(path),
      })),
    [navigation.visited]
  );

  return (
    <FolderBands
      idPrefix="explorer"
      onBack={navigation.canGoBack ? goBack : undefined}
      onForward={navigation.canGoForward ? goForward : undefined}
      onUp={goUp}
      onDelete={deletePath ? deleteSelection : undefined}
      addressIcon={addressIconFor(navigation.path)}
      addressText={displayPath(navigation.path)}
      addressEntries={visitedEntries}
      onAddressChoose={navigateTo}
    />
  );
}
