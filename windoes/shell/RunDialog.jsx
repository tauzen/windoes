import { useEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import Dialog from './Dialog.jsx';

export default function RunDialog() {
  const runInputRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [runValue, setRunValue] = useState('');

  const runActionHandlers = {
    openNotepad: () => WindoesApp.open.notepad(),
    openMyComputer: () => WindoesApp.open.myComputer(),
    openInternetExplorer: () => WindoesApp.open.internetExplorer(),
    openWinamp: () => WindoesApp.open.winamp(),
    openMinesweeper: () => WindoesApp.open.minesweeper(),
    openSolitaire: () => WindoesApp.open.solitaire(),
    openMinecraft: () => WindoesApp.open.minecraft(),
    openPaint: () => WindoesApp.open.paint(),
    openVirtualBoks: () => WindoesApp.open.virtualboks(),
  };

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

    const actionName = WindoesApp.config.runActions[cmd];
    if (actionName && runActionHandlers[actionName]) {
      runActionHandlers[actionName]();
    } else if (cmd === 'calc' || cmd === 'calc.exe') {
      WindoesApp.errorDialog.show({
        title: 'Calculator',
        text: "Windoes cannot find 'calc.exe'. Make sure you typed the name correctly, and then try again.",
        icon: 'error',
      });
    } else if (cmd.startsWith('http://') || cmd.startsWith('https://') || cmd.startsWith('www.')) {
      WindoesApp.open.internetExplorer();
      WindoesApp.browser.navigate?.(cmd);
    } else {
      WindoesApp.errorDialog.show({
        title: 'Run',
        text: `Windoes cannot find '${rawCommand}'. Make sure you typed the name correctly, and then try again. To search for a file, click the Start button, and then click Search.`,
        icon: 'error',
      });
    }
  }

  useEffect(() => {
    WindoesApp.runDialog.open = openDialog;
    WindoesApp.runDialog.close = closeDialog;
    return () => {
      delete WindoesApp.runDialog.open;
      delete WindoesApp.runDialog.close;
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
          <label>Open:</label>
          <input
            ref={runInputRef}
            type="text"
            id="runInput"
            value={runValue}
            onChange={(e) => setRunValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runCommand();
              if (e.key === 'Escape') closeDialog();
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
