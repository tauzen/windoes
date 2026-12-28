import WindoesApp from '../app-state.js';

// Page Setup and Print in Notepad and Internet Explorer: Windoes has no
// printers and no way to add one, so both say so in the app's own message box.
export function showNoPrinterMessage(title) {
  WindoesApp.state.dispatch({
    type: 'MESSAGE_BOX_SHOW',
    title,
    text: 'No printer is installed, so Windoes cannot print.',
    icon: 'warning',
  });
}
