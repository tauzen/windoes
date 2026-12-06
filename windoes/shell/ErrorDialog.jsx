import { useEffect, useState } from 'react';
import WindoesApp from '../app-state.js';
import Dialog from './Dialog.jsx';
import MessageBoxIcon from './MessageBoxIcon.jsx';

export default function ErrorDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('Windoes');
  const [text, setText] = useState('An error has occurred.');
  const [icon, setIcon] = useState('error');

  function show(err) {
    setTitle(err.title);
    setText(err.text);
    setIcon(err.icon);
    setIsOpen(true);
    WindoesApp.sound.playErrorSound();
  }

  function hide() {
    setIsOpen(false);
    // Every dismissed message box leaves a full quiet interval.
    WindoesApp.bsod.scheduleRandomBSOD();
    WindoesApp.bsod.scheduleRandomError();
  }

  useEffect(() => {
    WindoesApp.errorDialog.show = show;
    WindoesApp.errorDialog.hide = hide;
    WindoesApp.errorDialog.isOpen = () => isOpen;

    return () => {
      delete WindoesApp.errorDialog.show;
      delete WindoesApp.errorDialog.hide;
      delete WindoesApp.errorDialog.isOpen;
    };
  }, [isOpen]);

  return (
    <Dialog
      id="errorDialog"
      open={isOpen}
      boxClassName="message-box"
      title={title}
      titleId="errorDialogTitle"
      closeId="errorCloseBtn"
      onClose={hide}
      buttons={[{ id: 'errorOkBtn', label: 'OK', onClick: hide, isDefault: true }]}
    >
      <div className="dialog-body">
        <MessageBoxIcon name={icon} id="errorDialogIcon" />
        <div className="dialog-text" id="errorDialogText">
          {text}
        </div>
      </div>
    </Dialog>
  );
}
