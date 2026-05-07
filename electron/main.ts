import { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, screen } from 'electron'
import path from 'path'

if (process.platform === 'win32') {
  app.setAppUserModelId('com.healthflow.pomodoro')
}

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
const activeNotifications: BrowserWindow[] = []

const isDev = process.env.NODE_ENV === 'development'

function getAssetPath(filename: string): string {
  if (isDev) {
    return path.join(__dirname, '..', filename)
  }
  return path.join(__dirname, filename)
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 720,
    minWidth: 380,
    minHeight: 600,
    frame: true,
    resizable: true,
    transparent: false,
    backgroundColor: '#0f172a',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    if (isDev) {
      mainWindow?.webContents.openDevTools({ mode: 'detach' })
    }
  })

  if (isDev) {
    const devUrl = (process.env as any).VITE_DEV_SERVER_URL || 'http://localhost:5173'
    mainWindow.loadURL(devUrl)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('close', (e) => {
    if (tray) {
      e.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray() {
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show HealthFlow',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        tray = null
        app.quit()
      },
    },
  ])

  tray.setToolTip('HealthFlow Pomodoro')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// ---------------------------------------------------------------
// Custom styled notification popup window
// ---------------------------------------------------------------
function showCustomNotification(data: {
  type: string
  title: string
  message: string
}) {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  const notifWin = new BrowserWindow({
    width: 370,
    height: 130,
    x: screenWidth - 390,
    y: Math.round((screenHeight - 130) / 2),
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    focusable: false,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  // Load the notification HTML
  notifWin.loadFile(getAssetPath('electron/notification.html'))

  notifWin.once('ready-to-show', () => {
    // Send the notification data
    notifWin.webContents.send('notification-data', data)
    notifWin.show()

    // Stack multiple notifications by offsetting Y
    const offset = activeNotifications.length * 140
    const bounds = notifWin.getBounds()
    notifWin.setBounds({ ...bounds, y: bounds.y + offset })

    activeNotifications.push(notifWin)

    // Auto-close after 5 seconds
    setTimeout(() => {
      if (!notifWin.isDestroyed()) {
        notifWin.close()
      }
    }, 5000)

    notifWin.on('closed', () => {
      const idx = activeNotifications.indexOf(notifWin)
      if (idx > -1) activeNotifications.splice(idx, 1)
    })
  })
}

// IPC Handlers
ipcMain.handle('show-custom-notification', (_event, data: { type: string; title: string; message: string }) => {
  showCustomNotification(data)
})

ipcMain.handle('set-always-on-top', (_event, flag: boolean) => {
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(flag)
  }
})

ipcMain.on('minimize-to-tray', () => {
  if (mainWindow && tray) {
    mainWindow.hide()
  }
})

app.whenReady().then(() => {
  createWindow()
  createTray()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  } else if (mainWindow) {
    mainWindow.show()
  }
})

app.on('before-quit', () => {
  tray = null
})
