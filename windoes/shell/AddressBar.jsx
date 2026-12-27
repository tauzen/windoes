import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { listKey } from './drop-list.js';
import { usePopupMenu } from './popup-menu.js';
import { TextField } from './TextField.jsx';

// The drop list of the address combo: a plain window-frame box under the
// combo, one line per visited place, newest first.
function AddressHistoryList({ id, open, entries, onClose, onChoose, getAnchors }) {
  const listRef = usePopupMenu({
    open,
    x: open.left,
    y: open.top,
    onClose,
    getAnchors,
    focusFirst: open.viaKeyboard,
  });
  return (
    <div
      ref={listRef}
      className="drop-list address-list"
      id={id}
      role="menu"
      aria-label="Address history"
      style={{ width: open.width }}
    >
      {entries.map((entry) => (
        <button
          key={entry.label}
          type="button"
          role="menuitem"
          className="address-item"
          onClick={() => onChoose(entry.value)}
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The address bar of Internet Explorer and Explorer: grip, label, and the
 * Windows 98 combo that holds the location's icon, the address field and a
 * drop button listing the places this window has visited. F4 and Alt+Down
 * open the list from the field.
 *
 * @param {object} props
 * @param {string} props.inputId - Id of the address field.
 * @param {string} props.dropId - Id of the drop button.
 * @param {string} props.listId - Id of the drop list.
 * @param {string} [props.icon] - Class that picks the location's icon.
 * @param {{ value: unknown, label: string }[]} props.entries - Visited places, newest first.
 * @param {(value: unknown) => void} props.onChoose - Opens a chosen place.
 * @param {object} props.fieldProps - Props of the address field.
 * @param {string} [props.goId] - Id of a Go button after the combo; none without it.
 * @param {() => void} [props.onGo] - Called when Go is clicked.
 * @param {boolean} [props.expanded] - Another list of the field is open.
 * @param {(event: Event, closeList: () => void) => void} [props.onInput]
 * @param {(event: KeyboardEvent) => void} [props.onKeyDown] - Keys other than the list keys.
 * @param {() => void} [props.onListOpen] - Called as the drop list opens.
 * @param {import('react').RefObject<HTMLDivElement | null>} [props.comboRef]
 * @param {import('react').ReactNode} [props.children] - Extra popups of the combo.
 */
export default function AddressBar({
  inputId,
  dropId,
  listId,
  icon,
  entries,
  onChoose,
  fieldProps,
  goId,
  onGo,
  expanded = false,
  onInput,
  onKeyDown,
  onListOpen,
  comboRef: outerComboRef,
  children,
}) {
  const ownComboRef = useRef(null);
  const comboRef = outerComboRef ?? ownComboRef;
  const dropRef = useRef(null);
  const [list, setList] = useState(null);

  function openList(viaKeyboard) {
    onListOpen?.();
    const rect = comboRef.current.getBoundingClientRect();
    setList({ left: rect.left, top: rect.bottom, width: rect.width, viaKeyboard });
  }

  function closeList() {
    setList(null);
  }

  function onFieldKeyDown(event) {
    if (listKey(event) === 'toggle') {
      event.preventDefault();
      if (list) closeList();
      else openList(true);
      return;
    }
    onKeyDown?.(event);
  }

  function choose(value) {
    closeList();
    onChoose(value);
  }

  return (
    <div className="address-row">
      <div className="toolbar-grip"></div>
      <label htmlFor={inputId}>Address</label>
      <div className="combo" ref={comboRef}>
        <span className={icon ? `address-icon ${icon}` : 'address-icon'} aria-hidden="true"></span>
        <TextField
          {...fieldProps}
          id={inputId}
          aria-label="Address bar"
          aria-haspopup="menu"
          aria-expanded={list || expanded ? 'true' : 'false'}
          onInput={onInput && ((event) => onInput(event, closeList))}
          onKeyDown={onFieldKeyDown}
        />
        <button
          ref={dropRef}
          type="button"
          className="combo-drop"
          id={dropId}
          tabIndex={-1}
          aria-label="Show address history"
          aria-expanded={list ? 'true' : 'false'}
          onClick={() => (list ? closeList() : openList(false))}
        ></button>
        {list &&
          createPortal(
            <AddressHistoryList
              id={listId}
              open={list}
              entries={entries}
              onClose={closeList}
              onChoose={choose}
              getAnchors={() => [dropRef.current]}
            />,
            document.body
          )}
        {children}
      </div>
      {goId && (
        <button className="go-btn" id={goId} onClick={onGo}>
          <span className="ie-go-arrow" aria-hidden="true"></span>Go
        </button>
      )}
    </div>
  );
}
