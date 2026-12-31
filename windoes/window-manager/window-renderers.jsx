import { useRef, useSyncExternalStore } from 'react';
import WindoesApp from '../app-state.js';
import { appById, appIconStyle, iconStyle } from '../apps.js';
import { renderIntoSync } from '../react-view.js';
import Tooltip from '../shell/Tooltip.jsx';
import WindowMenuBar from '../shell/WindowMenuBar.jsx';
import { FrameResizeCorner, SizeGrip } from './size-grip.jsx';

// A window template and its task button name their app with `app`: an app id
// from `apps.js`, or a selector `(state) => appId` for a window that shows
// different apps. The app gives the caption and task-button icon, and the
// title and label when the template sets none.
//
// A task button's `label` is a string or a selector `(state) => string`. The
// button shows it whole, the stylesheet cuts it with an ellipsis, and the
// whole button shows it as its tooltip.
//
// `iconFull`, on a template and its task button, is a store
// `{ subscribe, get }` whose `get()` says whether the icon shows the app's
// full art (the Recycle Bin while it holds items).
//
// `icon`, on a template and its task button, is a selector
// `(state) => image path | undefined` for a window whose icon follows its
// content (an Explorer window shows its folder's icon); undefined shows the
// app's icon.

const NO_ICON = () => undefined;

const NEVER_FULL = { subscribe: () => () => {}, get: () => false };

function appLabel(app) {
  return typeof app === 'string' ? appById(app)?.label : undefined;
}

function isResizable(template) {
  return template.resizable !== false;
}

function templateTitle(template) {
  return template.title ?? appLabel(template.app);
}

function AppIcon({ app, full = NEVER_FULL, icon = NO_ICON, className }) {
  const appId = WindoesApp.state.use((s) => (typeof app === 'function' ? app(s) : app));
  const isFull = useSyncExternalStore(full.subscribe, full.get, full.get);
  const src = WindoesApp.state.use(icon);
  const style = src ? iconStyle(src) : appIconStyle(appId, 'small', isFull);
  return <span className={className} style={style} aria-hidden={true} />;
}

function WindowTitlebar({ windowId, template }) {
  const isActive = WindoesApp.state.use((s) => {
    const win = s.windows?.byId?.[windowId];
    return !!(win && win.focused && win.open && !win.minimized);
  });
  const maximized = WindoesApp.state.use((s) => !!s.windows?.byId?.[windowId]?.maximized);

  const hasMaxBtn = template.maximizeBtn;
  const minimizeRef = useRef(null);
  const maximizeRef = useRef(null);
  const closeRef = useRef(null);

  return (
    <div
      className={isActive ? 'titlebar' : 'titlebar inactive'}
      {...(template.titlebarId ? { id: template.titlebarId } : {})}
    >
      <div className="title-left">
        {template.app && (
          <AppIcon
            app={template.app}
            full={template.iconFull}
            icon={template.icon}
            className="app-title-logo"
          />
        )}
        <span {...(template.titleSpanId ? { id: template.titleSpanId } : {})}>
          {templateTitle(template)}
        </span>
      </div>
      <div className="window-controls">
        {template.minimizeBtnId && (
          <button
            ref={minimizeRef}
            className="ctrl-btn ctrl-min"
            id={template.minimizeBtnId}
            aria-label="Minimize"
            type="button"
          />
        )}
        {template.minimizeBtnId && <Tooltip anchor={minimizeRef} text="Minimize" />}
        {hasMaxBtn && (
          <button
            ref={maximizeRef}
            // ctrl-max stays in both states: the click listener finds the button by it.
            className={maximized ? 'ctrl-btn ctrl-max ctrl-restore' : 'ctrl-btn ctrl-max'}
            type="button"
            aria-label={maximized ? 'Restore' : 'Maximize'}
          />
        )}
        {hasMaxBtn && <Tooltip anchor={maximizeRef} text={maximized ? 'Restore' : 'Maximize'} />}
        {template.closeBtnId && (
          <button
            ref={closeRef}
            className="ctrl-btn ctrl-close"
            id={template.closeBtnId}
            aria-label="Close"
            type="button"
          />
        )}
        {template.closeBtnId && <Tooltip anchor={closeRef} text="Close" />}
      </div>
    </div>
  );
}

function WindowShell({ windowId, template }) {
  // `title` may be a React element (reactive titles), so prefer a plain-string
  // label for the menubar to avoid "[object Object] menu".
  const title = templateTitle(template);
  const menubarLabel = typeof title === 'string' ? title : template.ariaLabel || 'Window';

  return (
    <>
      <WindowTitlebar windowId={windowId} template={template} />

      {template.menubar && (
        <WindowMenuBar windowId={windowId} template={template} label={menubarLabel} />
      )}

      {template.toolbar && <div>{template.toolbar}</div>}

      {template.view !== undefined && <div className="view">{template.view}</div>}

      {template.statusBar && (
        <div className="status">
          {template.statusBar}
          {isResizable(template) && <SizeGrip />}
        </div>
      )}

      {isResizable(template) && !template.statusBar && <FrameResizeCorner />}
    </>
  );
}

export function buildHeadlessEl(tmpl) {
  const section = document.createElement('section');
  section.className =
    'window window-headless hidden' + (tmpl.className ? ' ' + tmpl.className : '');
  section.id = tmpl.id;
  section.setAttribute('aria-label', tmpl.ariaLabel || templateTitle(tmpl));

  renderIntoSync(section, <>{tmpl.view || null}</>);

  return section;
}

export function buildWindowEl(tmpl, windowId) {
  const section = document.createElement('section');
  section.className =
    'window hidden' +
    (tmpl.className ? ' ' + tmpl.className : '') +
    (isResizable(tmpl) ? ' window-resizable' : '');
  section.id = tmpl.id;
  section.setAttribute('aria-label', tmpl.ariaLabel || templateTitle(tmpl));

  renderIntoSync(section, <WindowShell windowId={windowId} template={tmpl} />);

  return section;
}

function TaskButtonContent({ button, cfg }) {
  const label = WindoesApp.state.use((s) =>
    typeof cfg.label === 'function' ? cfg.label(s) : (cfg.label ?? appLabel(cfg.app))
  );
  // The button element belongs to the window manager, not to this tree; the
  // tooltip anchors to it.
  const buttonRef = useRef(button);

  return (
    <>
      <AppIcon app={cfg.app} full={cfg.iconFull} icon={cfg.icon} className="task-icon" />
      <span {...(cfg.labelId ? { id: cfg.labelId } : {})}>{label}</span>
      <Tooltip anchor={buttonRef} text={label} />
    </>
  );
}

export function buildTaskBtn(cfg) {
  const btn = document.createElement('button');
  btn.className = 'task-button';
  btn.style.display = 'none';
  if (cfg.id) btn.id = cfg.id;

  renderIntoSync(btn, <TaskButtonContent button={btn} cfg={cfg} />);

  return btn;
}
