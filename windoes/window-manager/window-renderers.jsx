import WindoesApp from '../app-state.js';
import { appById, appIconStyle } from '../apps.js';
import { renderIntoSync } from '../react-view.js';
import WindowMenuBar from '../shell/WindowMenuBar.jsx';
import { FrameResizeCorner, SizeGrip } from './size-grip.jsx';

// A window template and its task button name their app with `app`: an app id
// from `apps.js`, or a selector `(state) => appId` for a window that shows
// different apps. The app gives the caption and task-button icon, and the
// title and label when the template sets none.

function appLabel(app) {
  return typeof app === 'string' ? appById(app)?.label : undefined;
}

function isResizable(template) {
  return template.resizable !== false;
}

function templateTitle(template) {
  return template.title ?? appLabel(template.app);
}

function AppIcon({ app, className }) {
  const appId = WindoesApp.state.use((s) => (typeof app === 'function' ? app(s) : app));
  return <span className={className} style={appIconStyle(appId, 'small')} aria-hidden={true} />;
}

function WindowTitlebar({ windowId, template }) {
  const isActive = WindoesApp.state.use((s) => {
    const win = s.windows?.byId?.[windowId];
    return !!(win && win.focused && win.open && !win.minimized);
  });
  const maximized = WindoesApp.state.use((s) => !!s.windows?.byId?.[windowId]?.maximized);

  const hasMaxBtn = template.maximizeBtn || template.maximizeBtnId;

  return (
    <div
      className={isActive ? 'titlebar' : 'titlebar inactive'}
      {...(template.titlebarId ? { id: template.titlebarId } : {})}
    >
      <div className="title-left">
        {template.app && <AppIcon app={template.app} className="app-title-logo" />}
        <span {...(template.titleSpanId ? { id: template.titleSpanId } : {})}>
          {templateTitle(template)}
        </span>
      </div>
      <div className="window-controls">
        {template.minimizeBtnId && (
          <button
            className="ctrl-btn"
            id={template.minimizeBtnId}
            aria-label="Minimize"
            type="button"
          >
            _
          </button>
        )}
        {hasMaxBtn && (
          <button
            className="ctrl-btn ctrl-max"
            type="button"
            aria-label={maximized ? 'Restore' : 'Maximize'}
            {...(template.maximizeBtnId ? { id: template.maximizeBtnId } : {})}
          >
            {maximized ? '⧉' : '□'}
          </button>
        )}
        {template.closeBtnId && (
          <button className="ctrl-btn" id={template.closeBtnId} aria-label="Close" type="button">
            ×
          </button>
        )}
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
  if (tmpl.style) section.style.cssText = tmpl.style;
  if (tmpl.useSharedWindowComponent) {
    section.dataset.windowComponent = 'true';
  }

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
  if (tmpl.style) section.style.cssText = tmpl.style;
  if (tmpl.useSharedWindowComponent) {
    section.dataset.windowComponent = 'true';
  }

  renderIntoSync(section, <WindowShell windowId={windowId} template={tmpl} />);

  return section;
}

export function buildTaskBtn(cfg) {
  const btn = document.createElement('button');
  btn.className = 'task-button';
  btn.style.display = 'none';
  if (cfg.id) btn.id = cfg.id;

  renderIntoSync(
    btn,
    <>
      <AppIcon app={cfg.app} className="task-icon" />
      <span {...(cfg.labelId ? { id: cfg.labelId } : {})}>{cfg.label ?? appLabel(cfg.app)}</span>
    </>
  );

  return btn;
}
