import WindoesApp from '../app-state.js';
import { isHtmlFilePath } from '../browser-url.mjs';
import { usePopupMenu } from './popup-menu.js';
import PopupMenuItems, { MENU_SEPARATOR } from './PopupMenuItems.jsx';

// HTML documents get Open (in Internet Explorer) plus an Open With submenu.
const HTML_FILE_ITEMS = [
  { label: '&Open', action: 'open', isDefault: true },
  {
    label: 'Open Wit&h',
    action: 'open-with',
    submenu: {
      id: 'explorerOpenWithSubmenu',
      items: [{ label: 'Notepad', action: 'open-with-notepad' }],
    },
  },
  MENU_SEPARATOR,
];

export default function ExplorerContextMenu() {
  const explorerState = WindoesApp.state.use((s) => s.explorer || {});
  const isOpen = !!explorerState.contextMenuOpen;
  const selectedPath = explorerState.selectedPath || null;
  const hasSelection = !!selectedPath;
  // System (protected) entries cannot be renamed or deleted.
  const isSystem = !!explorerState.selectedIsSystem;
  const canModify = hasSelection && !isSystem;
  const isHtmlFile = explorerState.selectedType === 'file' && isHtmlFilePath(selectedPath);
  const items = [
    ...(isHtmlFile ? HTML_FILE_ITEMS : []),
    { label: '&New Folder', action: 'new-folder' },
    MENU_SEPARATOR,
    { label: 'Rena&me', action: 'rename', disabled: !canModify },
    { label: '&Delete', action: 'delete', disabled: !canModify },
  ];

  function closeMenu() {
    WindoesApp.state.dispatch({ type: 'EXPLORER_CONTEXT_CLOSE' });
  }

  function runAction({ action: actionType }) {
    WindoesApp.events.explorerInteraction.emit({
      type: actionType,
      selectedPath,
    });
    closeMenu();
  }

  const menuRef = usePopupMenu({
    open: isOpen,
    x: explorerState.contextMenuX || 0,
    y: explorerState.contextMenuY || 0,
    onClose: closeMenu,
  });

  return (
    <div
      ref={menuRef}
      className={`context-menu explorer-ctx${isOpen ? ' open' : ''}`}
      id="explorerContextMenu"
      role="menu"
    >
      {/* Keyed on open, so "Open With" starts collapsed each time the menu opens. */}
      <PopupMenuItems key={isOpen ? 'open' : 'closed'} items={items} onSelect={runAction} />
    </div>
  );
}
