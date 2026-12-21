// Presentational building blocks for the Start menu, driven by the data model
// in `start-menu-config.js`. These render markup only; all behaviour (which
// submenus to keep open, what an item does) is passed in as callbacks so the
// same components serve both the root menu and every nested submenu.

import { appIconStyle } from '../apps.js';
import AccessLabel, { accessKeyOf, accessLabelText } from './AccessLabel.jsx';
import { SUBMENU_FAMILY } from './start-menu-config.js';

/**
 * A single menu entry: a separator, an action leaf, or an arrow item that opens
 * a child submenu. `family` selects the `menu-*` vs `submenu-*` class set.
 *
 * @param {object} props
 * @param {object} props.item - Config entry from `start-menu-config.js`.
 * @param {{ itemBase: string, iconBase: string, iconSize: 'large' | 'small' }} props.family
 * @param {string[]} props.keep - Submenu keys this item keeps open.
 * @param {(keep: string[]) => void} props.onHover - Pointer entered: apply `keep` after the hover delay.
 * @param {(keep: string[]) => void} props.onOpen - Arrow item clicked: apply `keep` now.
 * @param {(item: object) => void} props.onSelect - Activate an action leaf.
 * @param {boolean} [props.expanded] - aria-expanded state for arrow items.
 * @param {import('react').Ref<HTMLButtonElement>} [props.triggerRef] - Arrow trigger ref.
 */
export function MenuItem({ item, family, keep, onHover, onOpen, onSelect, expanded, triggerRef }) {
  if (item.separator) {
    return <div className="menu-separator" role="separator"></div>;
  }

  const isArrow = Boolean(item.submenu);
  const className = `${family.itemBase}${isArrow ? ` ${family.itemBase}-arrow` : ''}`;
  let icon;
  if (item.disabled) {
    // An empty icon slot keeps the label in line with its neighbours.
    icon = <span className={family.iconBase} aria-hidden={true}></span>;
  } else if (item.app) {
    icon = (
      <span
        className={family.iconBase}
        style={appIconStyle(item.app, family.iconSize)}
        aria-hidden={true}
      ></span>
    );
  } else {
    icon = (
      <span
        className={`${family.iconBase} ${family.iconBase}-${item.icon}`}
        aria-hidden={true}
      ></span>
    );
  }

  if (item.disabled) {
    // `aria-disabled`, not `disabled`, so the row still takes keyboard focus
    // as a greyed 98 menu row does; it has no click action.
    return (
      <button
        type="button"
        role="menuitem"
        className={className}
        id={item.id}
        aria-disabled="true"
        onMouseEnter={() => onHover(keep)}
      >
        {icon}
        <AccessLabel label={item.label} />
      </button>
    );
  }

  if (isArrow) {
    return (
      <button
        ref={triggerRef}
        type="button"
        role="menuitem"
        className={className}
        id={item.id}
        aria-haspopup="menu"
        aria-controls={item.submenu.id}
        aria-expanded={expanded ? 'true' : 'false'}
        data-access-key={accessKeyOf(item.label)}
        onMouseEnter={() => onHover(keep)}
        onClick={() => onOpen(keep)}
      >
        {icon}
        <AccessLabel label={item.label} />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      className={className}
      id={item.id}
      data-access-key={accessKeyOf(item.label)}
      onMouseEnter={() => onHover(keep)}
      onClick={() => onSelect(item)}
    >
      {icon}
      <AccessLabel label={item.label} />
    </button>
  );
}

/**
 * A cascading submenu panel. Open state is owned by the caller; leaving the
 * panel only reports `onPointerLeave`, so the open submenus stay as they are.
 *
 * @param {object} props
 * @param {object} props.submenu - Submenu config (`key`, `id`, `label`, `chain`, `items`, …).
 * @param {boolean} props.open
 * @param {object} props.style - Positioning style for this panel.
 * @param {import('react').Ref<HTMLDivElement>} props.panelRef
 * @param {Record<string, import('react').Ref<HTMLButtonElement>>} props.triggerRefs - Arrow item ref per submenu key.
 * @param {Record<string, boolean>} props.openByKey - Open flag per submenu key (for aria-expanded).
 * @param {(keep: string[]) => void} props.onHover
 * @param {(keep: string[]) => void} props.onOpen
 * @param {(item: object) => void} props.onSelect
 * @param {() => void} props.onPointerLeave - Pointer left the panel.
 * @param {(e: import('react').KeyboardEvent) => void} [props.onKeyDown] - Panel-level keyboard navigation.
 */
export function Submenu({
  submenu,
  open,
  style,
  panelRef,
  triggerRefs,
  openByKey,
  onHover,
  onOpen,
  onSelect,
  onPointerLeave,
  onKeyDown,
}) {
  return (
    <div
      ref={panelRef}
      className={`start-submenu${open ? ' open' : ''}`}
      id={submenu.id}
      role="menu"
      aria-label={accessLabelText(submenu.label)}
      style={style}
      onMouseLeave={onPointerLeave}
      onKeyDown={onKeyDown}
    >
      {submenu.items.map((item, i) => (
        <MenuItem
          key={item.id || `sep-${i}`}
          item={item}
          family={SUBMENU_FAMILY}
          keep={item.submenu ? [...submenu.chain, item.submenu.key] : submenu.chain}
          expanded={item.submenu ? openByKey[item.submenu.key] : undefined}
          triggerRef={item.submenu ? triggerRefs[item.submenu.key] : undefined}
          onHover={onHover}
          onOpen={onOpen}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
