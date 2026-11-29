import { useState } from 'react';
import WindoesApp from '../app-state.js';
import Dialog from './Dialog.jsx';

// The Shut Down dialog's radio options, in 98 order.
const SHUTDOWN_OPTIONS = [
  { value: 'shutdown', label: 'Shut down' },
  { value: 'restart', label: 'Restart' },
  { value: 'msdos', label: 'Restart in MS-DOS mode' },
];

function closeDialog() {
  WindoesApp.state.dispatch({ type: 'SHUTDOWN_DIALOG_CLOSE' });
}

function performShutdown() {
  WindoesApp.state.dispatch({ type: 'SHUTDOWN_SCREEN_SHOW' });
}

function performRestart() {
  WindoesApp.state.dispatch({ type: 'SHUTDOWN_SCREEN_HIDE' });
  location.reload();
}

function showHelp() {
  WindoesApp.errorDialog.show({
    title: 'Windoes Help',
    text: 'Help is not available for Shut Down.\n\nFor more information, click Start, and then click Help.',
    icon: 'info',
  });
}

// The Shut Down dialog and the "safe to turn off" screen it leads to.
export default function ShutDown() {
  const shutdownOpen = WindoesApp.state.use((s) => s.dialogs.shutdownOpen);
  const shutdownScreenVisible = WindoesApp.state.use((s) => s.dialogs.shutdownScreenVisible);
  const [shutdownOption, setShutdownOption] = useState('shutdown');
  const [wasOpen, setWasOpen] = useState(shutdownOpen);

  // Each time the dialog opens it starts on "Shut down".
  if (shutdownOpen !== wasOpen) {
    setWasOpen(shutdownOpen);
    if (shutdownOpen) setShutdownOption('shutdown');
  }

  return (
    <>
      <Dialog
        id="shutdownDialog"
        open={shutdownOpen}
        className="shutdown-dialog"
        title="Shut Down Windows"
        closeId="shutdownCloseBtn"
        onClose={closeDialog}
        buttons={[
          {
            id: 'shutdownOkBtn',
            label: 'OK',
            onClick: () => (shutdownOption === 'shutdown' ? performShutdown() : performRestart()),
            isDefault: true,
          },
          { id: 'shutdownCancelBtn', label: 'Cancel', onClick: closeDialog },
          { id: 'shutdownHelpBtn', label: 'Help', onClick: showHelp },
        ]}
      >
        <div className="dialog-body">
          <div className="shutdown-question">
            <img
              src="icons/my-computer-32.png"
              className="shutdown-computer-icon"
              alt="My Computer"
              draggable={false}
            />
            <div className="dialog-text">What do you want the computer to do?</div>
          </div>
          <div className="shutdown-options">
            {SHUTDOWN_OPTIONS.map(({ value, label }) => (
              <label key={value}>
                <input
                  type="radio"
                  name="shutdownOption"
                  value={value}
                  checked={shutdownOption === value}
                  onChange={() => setShutdownOption(value)}
                />
                <span className="shutdown-option-label">{label}</span>
              </label>
            ))}
          </div>
        </div>
      </Dialog>

      {shutdownScreenVisible ? (
        <div
          id="shutdownScreen"
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FF8000',
            // Twice the 11 px UI size keeps the pixel font on the device grid.
            fontSize: '22px',
            background: '#000',
            zIndex: 99998,
            textAlign: 'center',
          }}
        >
          <div>
            <div>It's now safe to turn off</div>
            <div>your computer.</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
