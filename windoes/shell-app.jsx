import { useRef, useState } from 'react';
import { RenderRegistryPortals } from './react-view.js';
import BootScreens from './shell/BootScreens.jsx';
import Desktop from './shell/Desktop.jsx';
import Taskbar from './shell/Taskbar.jsx';
import StartMenu from './shell/StartMenu.jsx';
import ShutDown from './shell/ShutDown.jsx';
import DesktopContextMenu from './shell/DesktopContextMenu.jsx';
import RunDialog from './shell/RunDialog.jsx';
import ErrorDialog from './shell/ErrorDialog.jsx';
import NotepadShortcuts from './shell/NotepadShortcuts.jsx';
import FileChooserDialog from './shell/FileChooserDialog.jsx';
import ExplorerContextMenu from './shell/ExplorerContextMenu.jsx';
import DragOverlay from './shell/DragOverlay.jsx';
import BusyCursor from './shell/BusyCursor.jsx';

export default function ShellApp() {
  const startButtonRef = useRef(null);
  const desktopRef = useRef(null);
  const taskbarRef = useRef(null);
  const [desktopMenuAt, setDesktopMenuAt] = useState(null);

  return (
    <>
      <BootScreens />
      <Desktop desktopRef={desktopRef} onOpenMenu={setDesktopMenuAt} />
      <Taskbar taskbarRef={taskbarRef} startButtonRef={startButtonRef} />
      <StartMenu startButtonRef={startButtonRef} />
      <ShutDown />
      <DesktopContextMenu position={desktopMenuAt} onClose={() => setDesktopMenuAt(null)} />
      <RunDialog />
      <ErrorDialog />
      <NotepadShortcuts />
      <FileChooserDialog />
      <ExplorerContextMenu />
      <DragOverlay />
      <BusyCursor />
      <RenderRegistryPortals />
    </>
  );
}
