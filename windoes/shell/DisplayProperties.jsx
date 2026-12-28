import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import { COLOUR_SCHEMES } from '../colour-schemes.mjs';
import { WALLPAPERS, WALLPAPER_DISPLAYS, sameBackground } from '../desktop-backgrounds.mjs';
import { SCREEN_SAVERS, WAIT_MAX, WAIT_MIN, sameScreenSaver } from '../screen-savers.mjs';
import AccessLabel from './AccessLabel.jsx';
import { DesktopPattern, DesktopWallpaper } from './DesktopBackground.jsx';
import Dialog, { DialogLabel } from './Dialog.jsx';
import DropDownList from './DropDownList.jsx';
import ListBox from './ListBox.jsx';
import PatternDialog from './PatternDialog.jsx';
import { PipesCanvas } from './ScreenSaver.jsx';
import TabControl, { steppedTabId, tabStepForKey } from './TabControl.jsx';

// The Windows 98 Display Properties sheet that Desktop > Properties opens. Each
// page is laid out as in 98. The Background, Screen Saver and Appearance tabs
// work: their choices are drafts in the store until Apply or OK puts them on
// the shell. The controls of the other pages are disabled until their tab
// works. The monitor preview is drawn in CSS for Windoes
// (display-properties.css); its screen shows the desktop background scaled
// down, or the chosen screensaver.

const TABS = [
  { id: 'background', label: 'Background' },
  { id: 'screen-saver', label: 'Screen Saver' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'effects', label: 'Effects' },
  { id: 'web', label: 'Web' },
  { id: 'settings', label: 'Settings' },
];

function closeSheet() {
  WindoesApp.state.dispatch({ type: 'DISPLAY_PROPERTIES_CLOSE' });
}

function applyChanges() {
  WindoesApp.state.dispatch({ type: 'DISPLAY_PROPERTIES_APPLY' });
}

// The grid cell of Pipes on the monitor's small screen, in pixels.
const PREVIEW_CELL = 8;

/**
 * The monitor picture. Its screen shows `background`, or the desktop's own
 * background without one: the pattern at its own size, as in 98, and the
 * wallpaper scaled from the real screen to the preview screen. With a
 * `saver` other than (None), the screen shows that screensaver running.
 */
function MonitorPreview({ background, saver = 'none' }) {
  const applied = WindoesApp.state.use((s) => s.desktop.background);
  const shown = background ?? applied;
  const screenRef = useRef(null);
  const [scale, setScale] = useState(null);

  useLayoutEffect(() => {
    const screen = screenRef.current;
    setScale({
      x: screen.clientWidth / window.innerWidth,
      y: screen.clientHeight / window.innerHeight,
    });
  }, []);

  return (
    <div className="monitor-preview" aria-hidden={true}>
      <div className="monitor-case">
        <div className="monitor-screen">
          <div className="monitor-desktop" ref={screenRef}>
            <DesktopPattern pattern={shown.pattern} />
            {scale && (
              <DesktopWallpaper
                wallpaper={shown.wallpaper}
                display={shown.display}
                style={{
                  width: window.innerWidth,
                  height: window.innerHeight,
                  transform: `scale(${scale.x}, ${scale.y})`,
                }}
              />
            )}
            {saver === 'pipes' && (
              <div className="monitor-saver">
                <PipesCanvas cell={PREVIEW_CELL} />
              </div>
            )}
          </div>
        </div>
        <div className="monitor-light" />
      </div>
      <div className="monitor-neck" />
      <div className="monitor-base" />
    </div>
  );
}

function GroupBox({ label, labelId, className = '', disabled = true, children }) {
  return (
    <fieldset className={['group-box', className].filter(Boolean).join(' ')} disabled={disabled}>
      <legend id={labelId}>
        <AccessLabel label={label} />
      </legend>
      {children}
    </fieldset>
  );
}

function PushButton({ label, className = '', id, disabled = true, onClick }) {
  return (
    <button
      type="button"
      id={id}
      className={['dialog-btn', className].filter(Boolean).join(' ')}
      disabled={disabled}
      onClick={onClick}
    >
      <AccessLabel label={label} />
    </button>
  );
}

// The disabled drop-down lists of the pages that do not work yet show one
// option and never change.
const SHOWN = 'shown';

function shownOption(name) {
  return [{ id: SHOWN, name }];
}

function ignoreChange() {}

function CheckBox({ id, label, checked = false }) {
  return (
    <div className="check-row">
      <input type="checkbox" className="check-box" id={id} checked={checked} readOnly disabled />
      <DialogLabel htmlFor={id} label={label} className="disabled-text" />
    </div>
  );
}

// Each wallpaper line shows the image document icon, as in 98; (None) has none.
const WALLPAPER_ITEMS = [
  { id: null, label: '(None)' },
  ...WALLPAPERS.map((wallpaper) => ({
    id: wallpaper.id,
    label: wallpaper.name,
    icon: 'icons/image-document-16.png',
  })),
];

function chooseBackground(change) {
  WindoesApp.state.dispatch({ type: 'DISPLAY_BACKGROUND_CHOOSE', change });
}

// As in 98, Display is greyed while the wallpaper is (None), and Pattern...
// while a tiled or stretched wallpaper covers the whole screen.
function BackgroundPage() {
  const draft = WindoesApp.state.use((s) => s.dialogs.backgroundDraft);
  const patternShows = !draft.wallpaper || draft.display === 'center';
  return (
    <div className="display-page background-page">
      <MonitorPreview background={draft} />
      <div className="background-wallpaper">
        <DialogLabel
          id="displayWallpaperLabel"
          htmlFor="displayWallpaperList"
          label="Select an HTML &Document or a picture:"
        />
        <div className="background-wallpaper-row">
          <ListBox
            id="displayWallpaperList"
            items={WALLPAPER_ITEMS}
            selectedId={draft.wallpaper}
            labelledBy="displayWallpaperLabel"
            className="wallpaper-list"
            onSelect={(wallpaper) => chooseBackground({ wallpaper })}
          />
          <div className="background-wallpaper-buttons">
            <PushButton label="&Browse..." />
            <PushButton
              id="displayPatternBtn"
              label="&Pattern..."
              disabled={!patternShows}
              onClick={() => WindoesApp.state.dispatch({ type: 'PATTERN_DIALOG_OPEN' })}
            />
            <DialogLabel
              id="displayWallpaperModeLabel"
              htmlFor="displayWallpaperMode"
              label="D&isplay:"
              className={draft.wallpaper ? undefined : 'disabled-text'}
            />
            <DropDownList
              id="displayWallpaperMode"
              options={WALLPAPER_DISPLAYS}
              value={draft.display}
              labelledBy="displayWallpaperModeLabel"
              disabled={!draft.wallpaper}
              onChange={(display) => chooseBackground({ display })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function chooseScreenSaver(change) {
  WindoesApp.state.dispatch({ type: 'DISPLAY_SCREEN_SAVER_CHOOSE', change });
}

// As in 98, Preview and Wait are greyed while the screensaver is (None).
// Settings..., Password protected and the energy settings stay greyed. Up and
// Down in the Wait field, or its arrow buttons, step the minutes.
function ScreenSaverPage() {
  const draft = WindoesApp.state.use((s) => s.dialogs.screenSaverDraft);
  const off = draft.saver === 'none';
  const stepWait = (by) => chooseScreenSaver({ wait: draft.wait + by });
  return (
    <div className="display-page screen-saver-page">
      <MonitorPreview saver={draft.saver} />
      <GroupBox label="&Screen Saver" labelId="displayScreenSaverLabel" disabled={false}>
        <div className="screen-saver-row">
          <DropDownList
            id="displayScreenSaver"
            options={SCREEN_SAVERS}
            value={draft.saver}
            labelledBy="displayScreenSaverLabel"
            onChange={(saver) => chooseScreenSaver({ saver })}
            className="screen-saver-combo"
          />
          <PushButton label="Se&ttings..." />
          <PushButton
            id="displayScreenSaverPreviewBtn"
            label="Pre&view"
            disabled={off}
            onClick={() =>
              WindoesApp.state.dispatch({ type: 'SCREEN_SAVER_START', saver: draft.saver })
            }
          />
        </div>
        <div className="screen-saver-row">
          <CheckBox id="displayPassword" label="&Password protected" />
          <PushButton label="&Change..." />
          <DialogLabel
            htmlFor="displayWait"
            label="&Wait:"
            className={off ? 'disabled-text' : undefined}
          />
          <div className="spin-field">
            <input
              id="displayWait"
              role="spinbutton"
              inputMode="numeric"
              aria-valuemin={WAIT_MIN}
              aria-valuemax={WAIT_MAX}
              aria-valuenow={draft.wait}
              value={draft.wait}
              disabled={off}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '');
                if (digits) chooseScreenSaver({ wait: Number(digits) });
              }}
              onKeyDown={(event) => {
                const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
                if (!by) return;
                event.preventDefault();
                stepWait(by);
              }}
            />
            <span className="spin-buttons" aria-hidden={true}>
              <SpinButton className="spin-up" disabled={off} onStep={() => stepWait(1)} />
              <SpinButton className="spin-down" disabled={off} onStep={() => stepWait(-1)} />
            </span>
          </div>
          <span className={off ? 'disabled-text' : undefined}>minutes</span>
        </div>
      </GroupBox>
      <GroupBox label="Energy saving features of monitor">
        <div className="screen-saver-row">
          <span className="disabled-text energy-text">
            To adjust the power settings for your monitor, click Settings.
          </span>
          <PushButton label="Setti&ngs..." />
        </div>
      </GroupBox>
    </div>
  );
}

// An arrow button of a spin field. Pressing it leaves focus in the field.
function SpinButton({ className, disabled, onStep }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className={className}
      disabled={disabled}
      onMouseDown={(event) => {
        event.preventDefault();
        if (event.button === 0) onStep();
      }}
    />
  );
}

// The sample is drawn in the chosen scheme before Apply: its `data-scheme`
// selects that scheme's palette block in base.css for the sample alone.
function AppearancePage() {
  const draft = WindoesApp.state.use((s) => s.dialogs.schemeDraft);
  return (
    <div className="display-page appearance-page">
      <div className="appearance-preview" data-scheme={draft} aria-hidden={true}>
        <div className="sample-window sample-inactive">
          <div className="sample-caption sample-caption-inactive">Inactive Window</div>
        </div>
        <div className="sample-window sample-active">
          <div className="sample-caption">Active Window</div>
          <div className="sample-menu">
            <span>Normal</span>
            <span className="disabled-text">Disabled</span>
            <span className="sample-menu-selected">Selected</span>
          </div>
          <div className="sample-client">
            <span>Window Text</span>
            <span className="sample-scrollbar" />
          </div>
        </div>
        <div className="sample-window sample-message">
          <div className="sample-caption">Message Box</div>
          <div className="sample-message-body">
            <span>Message Text</span>
            <span className="sample-ok">OK</span>
          </div>
        </div>
      </div>
      <div className="appearance-row">
        <div className="appearance-field appearance-scheme">
          <DialogLabel id="displaySchemeLabel" htmlFor="displayScheme" label="S&cheme:" />
          <DropDownList
            id="displayScheme"
            options={COLOUR_SCHEMES}
            value={draft}
            labelledBy="displaySchemeLabel"
            onChange={(scheme) =>
              WindoesApp.state.dispatch({ type: 'DISPLAY_SCHEME_CHOOSE', scheme })
            }
          />
        </div>
        <PushButton label="Sa&ve As..." />
        <PushButton label="&Delete" />
      </div>
      <div className="appearance-row">
        <div className="appearance-field appearance-item">
          <DialogLabel
            id="displayItemLabel"
            htmlFor="displayItem"
            label="&Item:"
            className="disabled-text"
          />
          <DropDownList
            id="displayItem"
            options={shownOption('Desktop')}
            value={SHOWN}
            labelledBy="displayItemLabel"
            onChange={ignoreChange}
            disabled
          />
        </div>
        <div className="appearance-field appearance-size">
          <DialogLabel
            id="displayItemSizeLabel"
            htmlFor="displayItemSize"
            label="Si&ze:"
            className="disabled-text"
          />
          <DropDownList
            id="displayItemSize"
            options={shownOption('')}
            value={SHOWN}
            labelledBy="displayItemSizeLabel"
            onChange={ignoreChange}
            disabled
          />
        </div>
        <div className="appearance-field appearance-color">
          <DialogLabel htmlFor="displayItemColor" label="Co&lor:" className="disabled-text" />
          <button type="button" id="displayItemColor" className="color-button" disabled>
            <span className="color-swatch" data-scheme={draft} />
            <span className="combo-drop" aria-hidden={true} />
          </button>
        </div>
      </div>
      <div className="appearance-row">
        <div className="appearance-field appearance-item">
          <DialogLabel
            id="displayFontLabel"
            htmlFor="displayFont"
            label="&Font:"
            className="disabled-text"
          />
          <DropDownList
            id="displayFont"
            options={shownOption('')}
            value={SHOWN}
            labelledBy="displayFontLabel"
            onChange={ignoreChange}
            disabled
          />
        </div>
        <div className="appearance-field appearance-size">
          <DialogLabel
            id="displayFontSizeLabel"
            htmlFor="displayFontSize"
            label="Si&ze:"
            className="disabled-text"
          />
          <DropDownList
            id="displayFontSize"
            options={shownOption('')}
            value={SHOWN}
            labelledBy="displayFontSizeLabel"
            onChange={ignoreChange}
            disabled
          />
        </div>
        <div className="appearance-field appearance-color">
          <DialogLabel htmlFor="displayFontColor" label="Colo&r:" className="disabled-text" />
          <button type="button" id="displayFontColor" className="color-button" disabled>
            <span className="color-swatch color-swatch-text" data-scheme={draft} />
            <span className="combo-drop" aria-hidden={true} />
          </button>
        </div>
        <button type="button" className="dialog-btn font-style-btn font-bold" disabled>
          B
        </button>
        <button type="button" className="dialog-btn font-style-btn font-italic" disabled>
          I
        </button>
      </div>
    </div>
  );
}

const DESKTOP_ICONS = [
  { id: 'my-computer', label: 'My Computer' },
  { id: 'my-documents', label: 'My Documents' },
  { id: 'recycle-full', label: 'Recycle Bin (full)' },
  { id: 'recycle-empty', label: 'Recycle Bin (empty)' },
];

const VISUAL_EFFECTS = [
  { id: 'displayLargeIcons', label: '&Use large icons' },
  { id: 'displayAllColors', label: 'Show icons using all possible &colors', checked: true },
  { id: 'displayAnimate', label: '&Animate windows, menus and lists', checked: true },
  { id: 'displaySmoothFonts', label: '&Smooth edges of screen fonts' },
  { id: 'displayDragContents', label: 'Show window contents while &dragging', checked: true },
];

function EffectsPage() {
  return (
    <div className="display-page effects-page">
      <GroupBox label="Desktop icons">
        <ul className="list-box effects-icons" aria-disabled={true}>
          {DESKTOP_ICONS.map((icon, index) => (
            <li key={icon.id} className={index === 0 ? 'selected' : undefined}>
              <span className={`effects-icon effects-icon-${icon.id}`} />
              <span className="effects-icon-label">{icon.label}</span>
            </li>
          ))}
        </ul>
        <div className="effects-icon-buttons">
          <PushButton label="C&hange Icon..." />
          <PushButton label="Defaul&t Icon" />
        </div>
      </GroupBox>
      <GroupBox label="Visual effects">
        {VISUAL_EFFECTS.map((effect) => (
          <CheckBox key={effect.id} {...effect} />
        ))}
      </GroupBox>
    </div>
  );
}

function WebPage() {
  return (
    <div className="display-page web-page">
      <MonitorPreview />
      <CheckBox id="displayActiveDesktop" label="&View my Active Desktop as a web page" />
      <div className="web-row">
        <ul className="list-box web-items" aria-disabled={true}>
          <li>
            <input type="checkbox" className="check-box" checked readOnly disabled />
            Internet Explorer Channel Bar
          </li>
        </ul>
        <div className="web-buttons">
          <PushButton label="&New..." />
          <PushButton label="&Delete" />
          <PushButton label="&Properties" />
          <PushButton label="&Synchronize" />
        </div>
      </div>
      <div className="web-row web-folder-row">
        <span className="disabled-text">
          To change the way you click icons, click Folder Options.
        </span>
        <PushButton label="F&older Options..." />
        <PushButton label="&Reset All..." />
      </div>
    </div>
  );
}

function SettingsPage() {
  const screenArea = `${window.innerWidth} by ${window.innerHeight} pixels`;
  return (
    <div className="display-page settings-page">
      <MonitorPreview />
      <div className="settings-display">
        <span className="disabled-text">Display:</span>
        <span className="disabled-text">Default Monitor on Windoes Display Adapter</span>
      </div>
      <div className="settings-groups">
        <GroupBox label="&Colors" labelId="displayColorsLabel" className="settings-colors">
          <DropDownList
            id="displayColors"
            options={shownOption('High Color (16 bit)')}
            value={SHOWN}
            labelledBy="displayColorsLabel"
            onChange={ignoreChange}
            disabled
          />
          <div className="color-bar" aria-hidden={true} />
        </GroupBox>
        <GroupBox label="&Screen area" className="settings-area">
          <div className="slider-row">
            <span className="disabled-text">Less</span>
            <span className="slider" aria-hidden={true}>
              <span className="slider-track" />
              <span className="slider-thumb" />
            </span>
            <span className="disabled-text">More</span>
          </div>
          <span className="disabled-text settings-area-text">{screenArea}</span>
        </GroupBox>
      </div>
      <CheckBox id="displayExtend" label="&Extend my Windows desktop onto this monitor." />
      <div className="settings-buttons">
        <PushButton label="&Troubleshoot..." />
        <PushButton label="Ad&vanced..." />
      </div>
    </div>
  );
}

const PAGES = {
  background: BackgroundPage,
  'screen-saver': ScreenSaverPage,
  appearance: AppearancePage,
  effects: EffectsPage,
  web: WebPage,
  settings: SettingsPage,
};

export default function DisplayProperties() {
  const open = WindoesApp.state.use((s) => s.dialogs.displayPropertiesOpen);
  const unchanged = WindoesApp.state.use(
    (s) =>
      sameBackground(s.dialogs.backgroundDraft, s.desktop.background) &&
      s.dialogs.schemeDraft === s.desktop.scheme &&
      sameScreenSaver(s.dialogs.screenSaverDraft, s.screenSaver.choice)
  );
  const [tabId, setTabId] = useState(TABS[0].id);

  // Each opening starts on Background, as in 98.
  useEffect(() => {
    if (!open) setTabId(TABS[0].id);
  }, [open]);

  const Page = PAGES[tabId];

  return (
    <>
      <Dialog
        id="displayProperties"
        open={open}
        className="display-properties"
        title="Display Properties"
        closeId="displayPropertiesCloseBtn"
        onClose={closeSheet}
        onKeyDown={(event) => {
          const step = tabStepForKey(event);
          if (step) {
            event.preventDefault();
            setTabId(steppedTabId(TABS, tabId, step));
          }
        }}
        buttons={[
          {
            id: 'displayPropertiesOkBtn',
            label: 'OK',
            onClick: () => {
              applyChanges();
              closeSheet();
            },
            isDefault: true,
          },
          { id: 'displayPropertiesCancelBtn', label: 'Cancel', onClick: closeSheet },
          {
            id: 'displayPropertiesApplyBtn',
            label: 'Apply',
            onClick: applyChanges,
            disabled: unchanged,
          },
        ]}
      >
        {open && (
          <TabControl id="displayProperties" tabs={TABS} selectedId={tabId} onSelect={setTabId}>
            <Page />
          </TabControl>
        )}
      </Dialog>
      <PatternDialog />
    </>
  );
}
