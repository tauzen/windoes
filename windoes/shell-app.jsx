import { useRef, useState } from 'react';
import { RenderRegistryPortals } from './react-view.js';
import BootScreens from './shell/BootScreens.jsx';
import ColourScheme from './shell/ColourScheme.jsx';
import Desktop from './shell/Desktop.jsx';
import Taskbar from './shell/Taskbar.jsx';
import StartMenu from './shell/StartMenu.jsx';
import ShutDown from './shell/ShutDown.jsx';
import LogOffDialog from './shell/LogOffDialog.jsx';
import DesktopContextMenu from './shell/DesktopContextMenu.jsx';
import RunDialog from './shell/RunDialog.jsx';
import DisplayProperties from './shell/DisplayProperties.jsx';
import MessageBox from './shell/MessageBox.jsx';
import NotepadShortcuts from './shell/NotepadShortcuts.jsx';
import FileChooserDialog from './shell/FileChooserDialog.jsx';
import ExplorerContextMenu from './shell/ExplorerContextMenu.jsx';
import DragOverlay from './shell/DragOverlay.jsx';
import BusyCursor from './shell/BusyCursor.jsx';
import ScreenSaver from './shell/ScreenSaver.jsx';

export default function ShellApp() {
  const startButtonRef = useRef(null);
  const [desktopMenuAt, setDesktopMenuAt] = useState(null);

  return (
    <>
      <ColourScheme />
      <BootScreens />
      <Desktop onOpenMenu={setDesktopMenuAt} />
      <Taskbar startButtonRef={startButtonRef} />
      <StartMenu startButtonRef={startButtonRef} />
      <ShutDown />
      <LogOffDialog />
      <DesktopContextMenu position={desktopMenuAt} onClose={() => setDesktopMenuAt(null)} />
      <RunDialog />
      <DisplayProperties />
      <MessageBox />
      <NotepadShortcuts />
      <FileChooserDialog />
      <ExplorerContextMenu />
      <DragOverlay />
      <BusyCursor />
      <RenderRegistryPortals />
      <ScreenSaver />
    </>
  );
}
