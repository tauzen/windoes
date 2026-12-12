import WindoesApp from '../app-state.js';
import { usePopupMenu } from './popup-menu.js';
import PopupMenuItems, { MENU_SEPARATOR } from './PopupMenuItems.jsx';

const ITEMS = [
  { label: 'Arrange Icons', action: 'arrange' },
  { label: 'Line Up Icons', action: 'lineup' },
  MENU_SEPARATOR,
  { label: 'Refresh', action: 'refresh' },
  MENU_SEPARATOR,
  { label: 'Paste', action: 'paste', disabled: true },
  { label: 'Paste Shortcut', action: 'paste-shortcut', disabled: true },
  MENU_SEPARATOR,
  { label: 'New', action: 'new', arrow: true },
  MENU_SEPARATOR,
  { label: 'Properties', action: 'properties' },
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
      WindoesApp.errorDialog.show({
        title: 'Display Properties',
        text: 'Windoes XD\nMillennium Edition\n\nVersion 4.90.3000\n\nCopyright © Microsoft Corp. 1981-2000\n\nRegistered to: User\nProduct ID: 55274-OEM-0011903-00102',
        icon: 'info',
      });
    } else if (action === 'new') {
      WindoesApp.open.notepad();
    } else if (action === 'arrange') {
      WindoesApp.state.dispatch({ type: 'DESKTOP_ICONS_ARRANGE' });
    } else if (action === 'lineup') {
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
      <PopupMenuItems items={ITEMS} onSelect={onMenuAction} />
    </div>
  );
}
