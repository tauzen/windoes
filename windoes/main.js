import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import ShellApp from './shell-app.jsx';
import { BOOT_SEQUENCE_DELAY_MS } from './constants.js';
import { keepDesktopPositions } from './desktop-positions.js';

let bootTimerId = null;

async function bootstrap() {
  const appRoot = document.querySelector('#app');
  if (!appRoot) {
    throw new Error('Missing #app root element');
  }

  keepDesktopPositions();
  const root = createRoot(appRoot);
  flushSync(() => {
    root.render(React.createElement(ShellApp));
  });

  await import('./sound.js');
  await import('./window-manager.jsx');
  const { runBootSequence } = await import('./boot.js');
  await import('./bsod.js');
  await import('./ie-window.jsx');
  await import('./app-windows.jsx');
  await import('./utility-windows.jsx');

  bootTimerId = window.setTimeout(runBootSequence, BOOT_SEQUENCE_DELAY_MS);
}

bootstrap();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (bootTimerId) {
      window.clearTimeout(bootTimerId);
      bootTimerId = null;
    }
  });
}
