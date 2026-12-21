import WindoesApp from '../app-state.js';
import Dialog from './Dialog.jsx';

function closeDialog() {
  WindoesApp.state.dispatch({ type: 'LOG_OFF_DIALOG_CLOSE' });
}

// Windoes has no user accounts, so logging off starts a fresh session: the
// page reloads through the boot screen, as Restart in Shut Down does.
function logOff() {
  location.reload();
}

// The Start menu's Log Off question, with the 98 Yes and No answers.
export default function LogOffDialog() {
  const open = WindoesApp.state.use((s) => s.dialogs.logOffOpen);

  return (
    <Dialog
      id="logOffDialog"
      open={open}
      className="log-off-dialog"
      boxClassName="message-box"
      title="Log Off Windoes"
      closeId="logOffCloseBtn"
      onClose={closeDialog}
      buttons={[
        { id: 'logOffYesBtn', label: 'Yes', onClick: logOff, isDefault: true },
        { id: 'logOffNoBtn', label: 'No', onClick: closeDialog },
      ]}
    >
      <div className="dialog-body">
        <span className="dialog-icon" aria-hidden={true}></span>
        <div className="dialog-text">Are you sure you want to log off?</div>
      </div>
    </Dialog>
  );
}
