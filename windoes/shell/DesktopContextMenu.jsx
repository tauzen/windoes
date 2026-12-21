import WindoesApp from '../app-state.js';
import { usePopupMenu } from './popup-menu.js';
import PopupMenuItems, { MENU_SEPARATOR } from './PopupMenuItems.jsx';
import { productText } from './product-text.js';

const ITEMS = [
  {
    label: 'Arrange &Icons',
    action: 'arrange',
    submenu: {
      id: 'desktopArrangeSubmenu',
      // Size and date mean nothing for desktop shortcuts, and Auto Arrange is
      // not built; 98 greys entries that do not apply. The popup renderer has
      // no check mark, so Auto Arrange is a plain greyed row.
      items: [
        { label: 'by &Name', action: 'arrange-name' },
        { label: 'by &Type', action: 'arrange-type' },
        { label: 'by Si&ze', action: 'arrange-size', disabled: true },
        { label: 'by &Date', action: 'arrange-date', disabled: true },
        MENU_SEPARATOR,
        { label: '&Auto Arrange', action: 'auto-arrange', disabled: true },
      ],
    },
  },
  { label: 'Line &Up Icons', action: 'lineup' },
  MENU_SEPARATOR,
  { label: 'R&efresh', action: 'refresh' },
  MENU_SEPARATOR,
  { label: '&Paste', action: 'paste', disabled: true },
  { label: 'Paste &Shortcut', action: 'paste-shortcut', disabled: true },
  MENU_SEPARATOR,
  {
    label: 'Ne&w',
    action: 'new',
    submenu: {
      id: 'desktopNewSubmenu',
      items: [
        { label: '&Folder', action: 'new-folder', disabled: true },
        MENU_SEPARATOR,
        // A document type has no access letter, as in 98.
        { label: 'Text Document', action: 'new-text-document' },
      ],
    },
  },
  MENU_SEPARATOR,
  { label: 'P&roperties', action: 'properties' },
];

/**
 * The desktop right-click menu. `ShellApp` owns where it is open.
 *
 * @param {object} props
 * @param {{ x: number, y: number } | null} props.position - Open point, or null when closed.
 * @param {() => void} props.onClose - Close the menu.
 */
export default function DesktopContextMenu({ position, onClose }) {
  const menuRef = usePopupMenu({
    open: position,
    x: position?.x ?? 0,
    y: position?.y ?? 0,
    onClose,
  });

  function onMenuAction({ action }) {
    onClose();
    if (action === 'refresh') {
      WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_SHOW' });
    } else if (action === 'properties') {
      WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        title: 'Display Properties',
        text: productText(),
        icon: 'info',
      });
    } else if (action === 'new-text-document') {
      WindoesApp.open.notepad();
    } else if (action === 'arrange-type') {
      // The default order is the by Type order: system icons, then programs.
      WindoesApp.state.dispatch({ type: 'DESKTOP_ICONS_ARRANGE' });
    } else if (action === 'lineup' || action === 'arrange-name') {
      // Both need the measured icon grid, which the desktop owns.
      WindoesApp.events.desktopIconInteraction.emit({ type: action });
    }
  }

  return (
    <div
      ref={menuRef}
      className={`context-menu${position ? ' open' : ''}`}
      id="contextMenu"
      role="menu"
    >
      {/* Keyed on open, so "New" starts collapsed each time the menu opens. */}
      <PopupMenuItems key={position ? 'open' : 'closed'} items={ITEMS} onSelect={onMenuAction} />
    </div>
  );
}
