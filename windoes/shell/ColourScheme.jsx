import { useLayoutEffect } from 'react';
import WindoesApp from '../app-state.js';

// The colour scheme of the whole shell: the applied scheme's id on the root
// element selects its palette block in styles/base.css. It is set before the
// browser paints, so a restored scheme shows from the first frame.
export default function ColourScheme() {
  const scheme = WindoesApp.state.use((s) => s.desktop.scheme);
  useLayoutEffect(() => {
    document.documentElement.dataset.scheme = scheme;
  }, [scheme]);
  return null;
}
