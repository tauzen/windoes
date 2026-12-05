import { useEffect, useState } from 'react';
import WindoesApp from '../app-state.js';
import { usePopupMenu } from './popup-menu.js';

export default function DesktopContextMenu() {
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [clockTooltip, setClockTooltip] = useState({ open: false, text: '', x: 0, y: 0 });
  const menuRef = usePopupMenu({
    open: isContextMenuOpen,
    x: menuPosition.x,
    y: menuPosition.y,
    onClose: () => setIsContextMenuOpen(false),
  });

  function openContextMenu(e) {
    if (e.target.closest('.window') || e.target.closest('.icon')) return;
    e.preventDefault();
    setMenuPosition({ x: e.clientX, y: e.clientY });
    setIsContextMenuOpen(true);
  }

  function onMenuAction(action) {
    setIsContextMenuOpen(false);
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

  function onShowDesktopClick() {
    WindoesApp.WindowManager.minimizeAll();
  }

  function onClockEnter(e) {
    const now = new Date();
    setClockTooltip({
      open: true,
      text: now.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      x: e.clientX - 80,
      y: e.clientY - 24,
    });
  }

  function onClockLeave() {
    setClockTooltip((current) => ({ ...current, open: false }));
  }

  function onTrayVolumeClick() {
    WindoesApp.errorDialog.show({
      title: 'Volume Control',
      text: 'There are no active mixer devices available. To install mixer devices, go to Control Panel, click Printers and Other Hardware, and then click Add Hardware.\n\nThis program will now close.',
      icon: 'error',
    });
  }

  useEffect(() => {
    WindoesApp.desktopContext = {
      openContextMenu,
      onShowDesktopClick,
      onClockEnter,
      onClockLeave,
      onTrayVolumeClick,
    };

    return () => {
      delete WindoesApp.desktopContext;
    };
  }, []);

  return (
    <>
      <div
        ref={menuRef}
        className={`context-menu${isContextMenuOpen ? ' open' : ''}`}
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
      <div
        className="clock-tooltip"
        id="clockTooltip"
        style={{
          display: clockTooltip.open ? 'block' : 'none',
          left: `${clockTooltip.x}px`,
          top: `${clockTooltip.y}px`,
        }}
      >
        {clockTooltip.text}
      </div>
    </>
  );
}
