/// <reference types="vite/client" />

interface ElectronAPI {
  showCustomNotification: (data: { type: string; title: string; message: string }) => Promise<void>
  setAlwaysOnTop: (flag: boolean) => Promise<void>
  minimizeToTray: () => void
}

interface Window {
  electronAPI?: ElectronAPI
}
