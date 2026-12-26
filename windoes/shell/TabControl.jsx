import { useRef } from 'react';
import AccessLabel from './AccessLabel.jsx';

// The Windows 98 tab control of a property sheet: a row of tabs over one page.
// The selected tab stands 2 px taller and wider than the others and covers the
// page's top edge, so it reads as the front card. The caller owns which tab is
// selected. Pressing a tab selects it and focuses it; a click event selects it
// too, so a script or a screen reader can choose a tab. Left and Right move
// between tabs while the strip has focus. Ctrl+Tab and Ctrl+Shift+Tab work
// from anywhere in the sheet, so the sheet handles them with `tabStepForKey`.

/**
 * The step Ctrl+Tab (1) or Ctrl+Shift+Tab (-1) asks for, else 0.
 *
 * @param {{ key: string, ctrlKey: boolean, shiftKey: boolean, altKey: boolean }} event
 * @returns {-1 | 0 | 1}
 */
export function tabStepForKey(event) {
  if (event.key !== 'Tab' || !event.ctrlKey || event.altKey) return 0;
  return event.shiftKey ? -1 : 1;
}

/**
 * The id of the tab `step` places from `selectedId`, wrapping at either end.
 *
 * @param {{ id: string }[]} tabs
 * @param {string} selectedId
 * @param {number} step
 * @returns {string}
 */
export function steppedTabId(tabs, selectedId, step) {
  const index = tabs.findIndex((tab) => tab.id === selectedId);
  return tabs[(index + step + tabs.length) % tabs.length].id;
}

/**
 * @param {object} props
 * @param {string} props.id - Prefix of the tab and page element ids.
 * @param {{ id: string, label: string }[]} props.tabs - Tabs in strip order;
 *   a label may mark its access letter with `&`.
 * @param {string} props.selectedId - The id of the selected tab.
 * @param {(id: string) => void} props.onSelect - Select a tab.
 * @param {string} [props.className] - Extra class on the control.
 * @param {import('react').ReactNode} props.children - The selected tab's page.
 */
export default function TabControl({ id, tabs, selectedId, onSelect, className = '', children }) {
  const stripRef = useRef(null);

  function selectAndFocus(tabId) {
    onSelect(tabId);
    stripRef.current?.querySelector(`[data-tab-id="${tabId}"]`)?.focus();
  }

  function onStripKeyDown(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    selectAndFocus(steppedTabId(tabs, selectedId, step));
  }

  return (
    <div className={['tab-control', className].filter(Boolean).join(' ')}>
      <div ref={stripRef} className="tab-strip" role="tablist" onKeyDown={onStripKeyDown}>
        {tabs.map((tab) => {
          const selected = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${id}-tab-${tab.id}`}
              data-tab-id={tab.id}
              className="tab"
              aria-selected={selected}
              aria-controls={`${id}-page`}
              tabIndex={selected ? 0 : -1}
              onMouseDown={(event) => {
                // 98 selects on mouse down, and focus follows to the tab.
                event.preventDefault();
                selectAndFocus(tab.id);
              }}
              onClick={() => selectAndFocus(tab.id)}
            >
              <span className="tab-label">
                <AccessLabel label={tab.label} />
              </span>
            </button>
          );
        })}
      </div>
      <div
        className="tab-page"
        role="tabpanel"
        id={`${id}-page`}
        aria-labelledby={`${id}-tab-${selectedId}`}
      >
        {children}
      </div>
    </div>
  );
}
