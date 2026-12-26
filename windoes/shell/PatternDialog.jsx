import WindoesApp from '../app-state.js';
import { PATTERNS } from '../desktop-backgrounds.mjs';
import AccessLabel from './AccessLabel.jsx';
import Dialog, { DialogLabel } from './Dialog.jsx';
import { DesktopPattern } from './DesktopBackground.jsx';
import ListBox from './ListBox.jsx';

// The Pattern dialog that the Background tab's Pattern... button opens: the
// pattern list and a preview of the chosen pattern over the desktop colour.
// OK takes the chosen pattern back to the Background tab; Cancel, Escape and
// the close button leave the tab's pattern as it was. Editing a pattern is
// not offered.

const PATTERN_ITEMS = [
  { id: null, label: '(None)' },
  ...PATTERNS.map((pattern) => ({ id: pattern.id, label: pattern.name })),
];

function close(accept) {
  WindoesApp.state.dispatch({ type: 'PATTERN_DIALOG_CLOSE', accept });
}

export default function PatternDialog() {
  const patternDialog = WindoesApp.state.use((s) => s.dialogs.patternDialog);
  const pattern = patternDialog?.pattern ?? null;

  return (
    <Dialog
      id="patternDialog"
      open={patternDialog !== null}
      className="pattern-dialog"
      title="Pattern"
      closeId="patternDialogCloseBtn"
      onClose={() => close(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          close(false);
        }
      }}
      buttons={[
        { id: 'patternDialogOkBtn', label: 'OK', onClick: () => close(true), isDefault: true },
        { id: 'patternDialogCancelBtn', label: 'Cancel', onClick: () => close(false) },
      ]}
    >
      {patternDialog && (
        <div className="pattern-body">
          <div className="pattern-column">
            <DialogLabel id="patternListLabel" htmlFor="patternList" label="&Pattern:" />
            <ListBox
              id="patternList"
              items={PATTERN_ITEMS}
              selectedId={pattern}
              labelledBy="patternListLabel"
              className="pattern-list"
              onSelect={(id) =>
                WindoesApp.state.dispatch({ type: 'PATTERN_DIALOG_CHOOSE', pattern: id })
              }
            />
          </div>
          <div className="pattern-column">
            <span>Preview:</span>
            <div className="pattern-preview" aria-hidden={true}>
              <DesktopPattern pattern={pattern} />
            </div>
            <button type="button" className="dialog-btn" disabled>
              <AccessLabel label="&Edit Pattern..." />
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
