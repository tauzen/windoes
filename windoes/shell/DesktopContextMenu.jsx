import WindoesApp from '../app-state.js';
import { usePopupMenu } from './popup-menu.js';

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

  function onMenuAction(action) {
    onClose();
    if (action === 'refresh') {
      WindoesApp.ui.setBodyLoading?.(true);
    } else if (action === 'properties') {
      WindoesApp.errorDialog.show({
        title: 'Display Properties',
        text: 'Windoes XD\nMillennium Edition\n\nVersion 4.90.3000\n\nCopyright © Microsoft Corp. 1981-2000\n\nRegistered to: User\nProduct ID: 55274-OEM-0011903-00102',
        icon: 'info',
      });
    } else if (action === 'new') {
      WindoesApp.open.notepad();
    } else if (action === 'arrange' || action === 'lineup') {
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
      <button
        type="button"
        role="menuitem"
        className="context-menu-item"
        data-action="arrange"
        onClick={() => onMenuAction('arrange')}
      >
        Arrange Icons
      </button>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item"
        data-action="lineup"
        onClick={() => onMenuAction('lineup')}
      >
        Line Up Icons
      </button>
      <div className="menu-separator" role="separator"></div>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item"
        data-action="refresh"
        onClick={() => onMenuAction('refresh')}
      >
        Refresh
      </button>
      <div className="menu-separator" role="separator"></div>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item disabled"
        data-action="paste"
        disabled
      >
        Paste
      </button>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item disabled"
        data-action="paste-shortcut"
        disabled
      >
        Paste Shortcut
      </button>
      <div className="menu-separator" role="separator"></div>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item context-menu-item-arrow"
        data-action="new"
        onClick={() => onMenuAction('new')}
      >
        New
      </button>
      <div className="menu-separator" role="separator"></div>
      <button
        type="button"
        role="menuitem"
        className="context-menu-item"
        data-action="properties"
        onClick={() => onMenuAction('properties')}
      >
        Properties
      </button>
    </div>
  );
}
