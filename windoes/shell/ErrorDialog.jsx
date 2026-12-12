import { useEffect } from 'react';
import WindoesApp from '../app-state.js';
import Dialog from './Dialog.jsx';
import MessageBoxIcon from './MessageBoxIcon.jsx';

// The shell message box: the `messageBox` store slice. Callers dispatch
// MESSAGE_BOX_SHOW; OK and the close button dispatch MESSAGE_BOX_DISMISS.
export default function ErrorDialog() {
  const box = WindoesApp.state.use((s) => s.messageBox);

  // Each MESSAGE_BOX_SHOW makes a new open slice, so each show beeps once.
  useEffect(() => {
    if (box.open) WindoesApp.sound.playErrorSound();
  }, [box]);

  function hide() {
    WindoesApp.state.dispatch({ type: 'MESSAGE_BOX_DISMISS' });
  }

  return (
    <Dialog
      id="errorDialog"
      open={box.open}
      boxClassName="message-box"
      title={box.title}
      titleId="errorDialogTitle"
      closeId="errorCloseBtn"
      onClose={hide}
      buttons={[{ id: 'errorOkBtn', label: 'OK', onClick: hide, isDefault: true }]}
    >
      <div className="dialog-body">
        <MessageBoxIcon name={box.icon} id="errorDialogIcon" />
        <div className="dialog-text" id="errorDialogText">
          {box.text}
        </div>
      </div>
    </Dialog>
  );
}
