import { useEffect } from 'react';
import WindoesApp from '../app-state.js';

const SHORTCUTS = { s: 'save', o: 'open', n: 'new', p: 'print' };

// Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+Shift+S and Ctrl+P while focus is in Notepad.
// The File menu itself is part of Notepad's menu bar (`utility-windows.jsx`).
export default function NotepadShortcuts() {
  useEffect(() => {
    function onDocumentKeyDown(e) {
      if (!document.activeElement?.closest?.('#notepadWindow')) return;
      if (!(e.ctrlKey || e.metaKey)) return;

      const lower = e.key.toLowerCase();
      const type = lower === 's' && e.shiftKey ? 'save-as' : SHORTCUTS[lower];
      if (!type) return;
      e.preventDefault();
      WindoesApp.events.notepadInteraction.emit({ type });
    }

    document.addEventListener('keydown', onDocumentKeyDown);
    return () => document.removeEventListener('keydown', onDocumentKeyDown);
  }, []);

  return null;
}
