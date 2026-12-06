import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import WindoesApp from '../app-state.js';
import { appIconStyle } from '../apps.js';
import { launchApp } from '../launch-helpers.js';
import { usePopupMenu } from './popup-menu.js';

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
  WindoesApp.errorDialog.show({
    title: 'Volume Control',
    text: 'There are no active mixer devices available. To install mixer devices, go to Control Panel, click Printers and Other Hardware, and then click Add Hardware.\n\nThis program will now close.',
    icon: 'error',
  });
}

export default function Taskbar({ taskbarRef, startButtonRef }) {
  const bootDone = WindoesApp.state.use((s) => s.boot.done);
  const shutdownScreenVisible = WindoesApp.state.use((s) => s.dialogs.shutdownScreenVisible);
  const startMenuOpen = WindoesApp.state.use((s) => s.menus.startOpen);
  const [clockText, setClockText] = useState(() => formatClock(new Date()));
  const [clockTip, setClockTip] = useState({ open: false, text: '', x: 0, y: 0 });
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
    return () => {
      area.removeEventListener('contextmenu', onContextMenu);
      area.removeEventListener('keydown', onKeyDown);
    };
  }, []);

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

  function performWindowAction(action) {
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
  const canMaximize = !!(template?.maximizeBtn || template?.maximizeBtnId);
  const actions = [
    ['restore', 'Restore', !windowState || (!windowState.minimized && !windowState.maximized)],
    ['minimize', 'Minimize', !windowState || windowState.minimized],
    ['maximize', 'Maximize', !windowState || !canMaximize || windowState.maximized],
    ['close', 'Close', !windowState],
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
      ref={taskbarRef}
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
          type="button"
          className="ql-btn ql-ie"
          id="qlIE"
          style={appIconStyle('internetExplorer', 'small')}
          title="Launch Internet Explorer"
          aria-label="Launch Internet Explorer"
          onClick={() => launchApp('internetExplorer')}
        ></button>
        <button
          type="button"
          className="ql-btn ql-desktop"
          title="Show Desktop"
          aria-label="Show Desktop"
          onClick={() => WindoesApp.WindowManager.minimizeAll()}
        ></button>
      </div>
      <div className="task-divider"></div>
      <div className="task-area" id="taskArea" ref={taskAreaRef}></div>
      {menu && windowState && (
        <div ref={menuRef} className="context-menu open" role="menu" aria-label="Window menu">
          {actions.map(([action, label, disabled]) => (
            <button
              key={action}
              type="button"
              role="menuitem"
              className="context-menu-item"
              disabled={disabled}
              onClick={() => performWindowAction(action)}
            >
              {label}
            </button>
          ))}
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
        <span
          id="clock"
          onMouseEnter={(e) =>
            setClockTip({
              open: true,
              text: formatDate(new Date()),
              x: e.clientX - 80,
              y: e.clientY - 24,
            })
          }
          onMouseLeave={() => setClockTip((tip) => ({ ...tip, open: false }))}
        >
          {clockText}
        </span>
      </div>
      {/* On body, not in the taskbar: the taskbar's stacking context would put it under windows. */}
      {createPortal(
        <div
          className={`clock-tooltip${clockTip.open ? ' open' : ''}`}
          id="clockTooltip"
          style={{ left: clockTip.x, top: clockTip.y }}
        >
          {clockTip.text}
        </div>,
        document.body
      )}
    </div>
  );
}
