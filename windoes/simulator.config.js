const config = {
  // The product identity that Desktop Properties and every About box show.
  product: {
    name: 'Windoes',
    description: 'a Windows 98 SE style desktop in the browser',
    version: '4.10.2222 A',
  },
  // Uniform delays: blue screens 10–40 minutes, error boxes 5–25 minutes.
  // The quiet interval starts at boot and again after either kind is dismissed.
  bsodTiming: { quietMs: 10 * 60 * 1000, spreadMs: 30 * 60 * 1000 },
  bsodMessages: [
    'An exception 0E has occurred at 0028:C0011E36 in VxD VMM(01) +\n00010E36. This was called from 0028:C001747B in VxD VMM(01) +\n0001647B. It may be possible to continue normally.\n\n* Press any key to attempt to continue.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'A fatal exception 0D has occurred at 0028:C0034B80 in VxD VWIN32(05) +\n00002E80. The current application will be terminated.\n\n* Press any key to terminate the current application.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'A fatal exception 06 has occurred at 0028:C0235B2C in VxD VDD(03) +\n00001830. The current application will be terminated.\n\n* Press any key to attempt to continue.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'While initializing device IOS:\nWindoes protection error. You need to restart your computer.\n\nPress any key to continue _',
    'A fatal exception 0E has occurred at 0028:C02A7903 in VxD IFSMGR(01) +\n000137CF. The current application will be terminated.\n\n* Press any key to attempt to continue.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'An exception 0D has occurred at 0028:C004D5F0 in VxD VFAT(01) +\n0000B750. It may be possible to continue normally.\n\n* Press any key to attempt to continue.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'A fatal exception 0E has occurred at 0028:C001A34B in VxD VMM(01) +\n0001934B. The current application will be terminated.\n\n* Press any key to terminate the current application.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
    'Unable to write to drive C:\nData or files may be lost.\n\n* Press any key to attempt to continue.\n* Press CTRL+ALT+DEL to restart your computer. You will\n  lose any unsaved information in all applications.\n\nPress any key to continue _',
  ],
  errorTiming: { quietMs: 5 * 60 * 1000, spreadMs: 20 * 60 * 1000 },
  randomErrors: [
    {
      title: 'Explorer',
      text: 'This program has performed an illegal operation and will be shut down. If the problem persists, contact the program vendor.',
      icon: 'error',
    },
    {
      title: 'Windoes',
      text: 'Not enough memory to complete this operation. Close some programs and try again.',
      icon: 'warning',
    },
    {
      title: 'RUNDLL32',
      text: 'Error in MMSYSTEM.DLL. Missing entry: SndPlaySoundA',
      icon: 'error',
    },
    {
      title: 'Dr. Watson',
      text: 'Dr. Watson was unable to create a snapshot. Close some programs to free memory, and then try again.',
      icon: 'error',
    },
    {
      title: 'Windoes Update',
      text: 'Cannot display the page. A connection with the server could not be established. Check your connection settings and try again.',
      icon: 'warning',
    },
    {
      title: 'System Resources',
      text: 'There is not enough memory available to run this program. Quit one or more programs, and then try again.',
      icon: 'warning',
    },
    {
      title: 'Internet Explorer',
      text: 'This program has performed an illegal operation and will be shut down.\n\nIEXPLORE caused an invalid page fault in module MSHTML.DLL at 0167:7AE01F34.',
      icon: 'error',
    },
    {
      title: 'Disk Cleanup',
      text: 'The disk cleanup utility could not free any space. Your hard drive may be full.',
      icon: 'info',
    },
    {
      title: 'Explorer',
      text: 'EXPLORER caused an invalid page fault in module KERNEL32.DLL at 0177:BFF9DB61.',
      icon: 'error',
    },
    {
      title: 'Copying',
      text: 'Cannot copy file: The device is not ready.',
      icon: 'error',
    },
    {
      title: 'Dial-Up Networking',
      text: 'Error 680: There is no dial tone.\n\nMake sure your modem is connected to the phone line properly.',
      icon: 'error',
    },
    {
      title: 'Spool32',
      text: 'SPOOL32 caused a general protection fault in module GDI.EXE at 0001:000047EF.',
      icon: 'error',
    },
  ],
};

export default config;
