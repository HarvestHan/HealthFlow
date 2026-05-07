import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  showCustomNotification: (data: { type: string; title: string; message: string }) =>
    ipcRenderer.invoke('show-custom-notification', data),
  setAlwaysOnTop: (flag: boolean) =>
    ipcRenderer.invoke('set-always-on-top', flag),
  minimizeToTray: () => ipcRenderer.send('minimize-to-tray'),
})
