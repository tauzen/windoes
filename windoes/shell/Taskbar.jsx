import { useEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import { appIconStyle } from '../apps.js';
import { launchApp } from '../launch-helpers.js';
import { useLongPressContextMenu } from './long-press.js';
import { usePopupMenu } from './popup-menu.js';
import PopupMenuItems from './PopupMenuItems.jsx';
import Tooltip from './Tooltip.jsx';

function formatClock(now) {
  return now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDate(now) {
  return now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function showVolumeMessage() {
  WindoesApp.state.dispatch({
    type: 'MESSAGE_BOX_SHOW',
    title: 'Volume Control',
    text: 'There are no active mixer devices available. To install mixer devices, open Control Panel, and then double-click Add New Hardware.\n\nThis program will now close.',
    icon: 'error',
  });
}

export default function Taskbar({ startButtonRef }) {
  const bootDone = WindoesApp.state.use((s) => s.boot.done);
  const shutdownScreenVisible = WindoesApp.state.use((s) => s.dialogs.shutdownScreenVisible);
  const startMenuOpen = WindoesApp.state.use((s) => s.menus.startOpen);
  const [clockText, setClockText] = useState(() => formatClock(new Date()));
  const [menu, setMenu] = useState(null);
  const menuRef = usePopupMenu({
    open: menu,
    x: menu?.x ?? 0,
    y: menu?.y ?? 0,
    onClose: () => setMenu(null),
    focusFirst: !!menu?.keyboard,
  });
  const windowState = WindoesApp.state.use((s) => (menu ? s.windows.byId[menu.id] : null));
  const taskAreaRef = useRef(null);
  const ieButtonRef = useRef(null);
  const desktopButtonRef = useRef(null);
  const clockRef = useRef(null);
  const longPressHandlers = useLongPressContextMenu();

  // Task buttons are separate React roots the window manager appends here, so
  // the task area listens natively.
  useEffect(() => {
    const area = taskAreaRef.current;
    function onContextMenu(event) {
      openWindowMenu(event);
    }
    function onKeyDown(event) {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
        openWindowMenu(event, true);
      }
    }
    area.addEventListener('contextmenu', onContextMenu);
    area.addEventListener('keydown', onKeyDown);
    area.addEventListener('touchstart', longPressHandlers.onTouchStart);
    area.addEventListener('touchmove', longPressHandlers.onTouchMove);
    area.addEventListener('touchend', longPressHandlers.onTouchEnd);
    area.addEventListener('touchcancel', longPressHandlers.onTouchCancel);
    return () => {
      area.removeEventListener('contextmenu', onContextMenu);
      area.removeEventListener('keydown', onKeyDown);
      area.removeEventListener('touchstart', longPressHandlers.onTouchStart);
      area.removeEventListener('touchmove', longPressHandlers.onTouchMove);
      area.removeEventListener('touchend', longPressHandlers.onTouchEnd);
      area.removeEventListener('touchcancel', longPressHandlers.onTouchCancel);
    };
  }, [longPressHandlers]);

  function openWindowMenu(event, keyboard = false) {
    const button = event.target.closest('.task-button');
    if (!button || !event.currentTarget.contains(button)) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = button.getBoundingClientRect();
    setMenu({
      id: button.dataset.windowId,
      button,
      x: keyboard ? rect.left : event.clientX,
      y: keyboard ? rect.top : event.clientY,
      keyboard,
    });
  }

  function performWindowAction({ action }) {
    const manager = WindoesApp.WindowManager;
    if (action === 'restore') {
      if (windowState.minimized) manager.restore(menu.id);
      else if (windowState.maximized) manager.unmaximize(menu.id);
    } else {
      if (action === 'maximize' && windowState.minimized) manager.restore(menu.id);
      manager[action](menu.id);
    }
    setMenu(null);
    if (action !== 'close') menu.button.focus();
  }

  const template = menu && WindoesApp.WindowManager.get(menu.id)?.template;
  const canMaximize = !!template?.maximizeBtn;
  const items = [
    {
      label: '&Restore',
      action: 'restore',
      disabled: !windowState || (!windowState.minimized && !windowState.maximized),
    },
    { label: 'Mi&nimize', action: 'minimize', disabled: !windowState || windowState.minimized },
    {
      label: 'Ma&ximize',
      action: 'maximize',
      disabled: !windowState || !canMaximize || windowState.maximized,
    },
    { label: '&Close', action: 'close', disabled: !windowState },
  ];

  useEffect(() => {
    let intervalId;

    function updateClock() {
      setClockText(formatClock(new Date()));
    }

    function startClock() {
      if (intervalId || document.hidden) return;
      updateClock();
      intervalId = window.setInterval(updateClock, 1000);
    }

    function stopClock() {
      if (!intervalId) return;
      window.clearInterval(intervalId);
      intervalId = null;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stopClock();
      } else {
        startClock();
      }
    }

    startClock();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopClock();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <div
      className="taskbar"
      id="theTaskbar"
      style={{ display: bootDone && !shutdownScreenVisible ? '' : 'none' }}
    >
      <button
        ref={startButtonRef}
        className={`start-btn${startMenuOpen ? ' pressed' : ''}`}
        id="startButton"
        aria-haspopup="menu"
        aria-controls="startMenu"
        aria-expanded={startMenuOpen ? 'true' : 'false'}
        onClick={() => {
          WindoesApp.state.dispatch({ type: 'START_MENU_TOGGLE' });
          WindoesApp.sound.playClickSound();
        }}
      >
        <span className="start-flag"></span>
        <span>Start</span>
      </button>
      <div className="quick-launch" role="group" aria-label="Quick launch">
        <button
          ref={ieButtonRef}
          type="button"
          className="ql-btn ql-ie"
          id="qlIE"
          style={appIconStyle('internetExplorer', 'small')}
          aria-label="Launch Internet Explorer"
          onClick={() => launchApp('internetExplorer')}
        ></button>
        <Tooltip anchor={ieButtonRef} text="Launch Internet Explorer" />
        <button
          ref={desktopButtonRef}
          type="button"
          className="ql-btn ql-desktop"
          aria-label="Show Desktop"
          onClick={() => WindoesApp.WindowManager.minimizeAll()}
        ></button>
        <Tooltip anchor={desktopButtonRef} text="Show Desktop" />
      </div>
      <div className="task-divider"></div>
      <div className="task-area" id="taskArea" ref={taskAreaRef}></div>
      {menu && windowState && (
        <div ref={menuRef} className="context-menu open" role="menu" aria-label="Window menu">
          <PopupMenuItems items={items} onSelect={performWindowAction} />
        </div>
      )}
      <div className="tray">
        <button
          type="button"
          className="tray-volume"
          aria-label="Volume"
          id="trayVolume"
          onClick={showVolumeMessage}
        ></button>
        <span id="clock" ref={clockRef}>
          {clockText}
        </span>
        {/* The date is read on each render; the clock re-renders every minute. */}
        <Tooltip anchor={clockRef} text={formatDate(new Date())} id="clockTooltip" />
      </div>
    </div>
  );
}
