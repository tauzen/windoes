import { useEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import { appForRunCommand } from '../apps.js';
import { launchApp } from '../launch-helpers.js';
import { TextField } from './TextField.jsx';
import Dialog, { DialogLabel } from './Dialog.jsx';

export default function RunDialog() {
  const runInputRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [runValue, setRunValue] = useState('');

  function openDialog() {
    WindoesApp.state.dispatch({ type: 'START_MENU_CLOSE' });
    setRunValue('');
    setIsOpen(true);
    WindoesApp.sound.playClickSound();
  }

  function closeDialog() {
    setIsOpen(false);
  }

  function runCommand() {
    const rawCommand = runValue.trim();
    const cmd = rawCommand.toLowerCase();
    closeDialog();

    if (!cmd) return;

    const app = appForRunCommand(cmd);
    if (app) {
      launchApp(app.id);
    } else if (cmd === 'calc' || cmd === 'calc.exe') {
      WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        title: 'Calculator',
        text: "Windoes cannot find 'calc.exe'. Make sure you typed the name correctly, and then try again.",
        icon: 'error',
      });
    } else if (cmd.startsWith('http://') || cmd.startsWith('https://') || cmd.startsWith('www.')) {
      WindoesApp.open.internetExplorer();
      WindoesApp.browser.navigate?.(cmd);
    } else {
      WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        title: 'Run',
        text: `Windoes cannot find '${rawCommand}'. Make sure you typed the name correctly, and then try again. To search for a file, click the Start button, and then click Search.`,
        icon: 'error',
      });
    }
  }

  useEffect(() => {
    WindoesApp.runDialog.open = openDialog;
    return () => {
      delete WindoesApp.runDialog.open;
    };
  }, []);

  return (
    <Dialog
      id="runDialog"
      open={isOpen}
      className="run-dialog"
      title="Run"
      closeId="runCloseBtn"
      onClose={closeDialog}
      initialFocusRef={runInputRef}
      buttons={[
        { id: 'runOkBtn', label: 'OK', onClick: runCommand, isDefault: true },
        { id: 'runCancelBtn', label: 'Cancel', onClick: closeDialog },
        { label: 'Browse...' },
      ]}
    >
      <div className="dialog-body">
        <div className="run-icon-area">
          <div className="dialog-icon run-icon" aria-hidden={true} />
          <div className="dialog-text">
            Type the name of a program, folder, document, or Internet resource, and Windoes will
            open it for you.
          </div>
        </div>
        <div className="run-row">
          <DialogLabel htmlFor="runInput" label="&Open:" />
          <div className="run-combo">
            <TextField
              ref={runInputRef}
              id="runInput"
              value={runValue}
              onChange={(e) => setRunValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runCommand();
                if (e.key === 'Escape') closeDialog();
              }}
            />
            {/* 98 drops a command history list here; Windoes keeps none yet. */}
            <span className="run-drop-btn" aria-hidden={true} />
          </div>
        </div>
      </div>
    </Dialog>
  );
}
