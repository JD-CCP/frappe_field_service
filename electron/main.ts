import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, Notification, globalShortcut } from 'electron'
import path from 'path'
import { initDatabase, getTasks, createTask, updateTask, deleteTask, getSettings, updateSettings, getTaskById } from './database'
import { scheduleReminders, cancelAllReminders } from './scheduler'
import { calculateNudgeConfig } from './notifications'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

const DIST_ELECTRON = path.join(__dirname)
const DIST = path.join(DIST_ELECTRON, '../dist')

// Lazy evaluation to avoid accessing app.isPackaged before electron is ready
function getPublicPath() {
  return app.isPackaged ? DIST : path.join(DIST_ELECTRON, '../public')
}

function createWindow() {
  const PUBLIC = getPublicPath()

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(PUBLIC, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'default',
    show: false,
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(DIST, 'index.html'))
  }
}

function createTray() {
  const PUBLIC = getPublicPath()
  const iconPath = path.join(PUBLIC, 'tray-icon.png')
  const icon = nativeImage.createFromPath(iconPath)
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Fisk',
      click: () => mainWindow?.show()
    },
    {
      label: 'Quick Add Task',
      accelerator: 'CmdOrCtrl+Shift+T',
      click: () => {
        mainWindow?.show()
        mainWindow?.webContents.send('quick-add-task')
      }
    },
    { type: 'separator' },
    {
      label: "Today's Tasks",
      click: () => {
        mainWindow?.show()
        mainWindow?.webContents.send('show-today')
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setToolTip('Fisk - Smart Todo Manager')
  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    mainWindow?.show()
  })
}

function setupIPC() {
  // Task operations
  ipcMain.handle('tasks:getAll', async () => {
    return getTasks()
  })

  ipcMain.handle('tasks:getById', async (_, id: string) => {
    return getTaskById(id)
  })

  ipcMain.handle('tasks:create', async (_, task) => {
    const newTask = createTask(task)
    scheduleReminders(newTask)
    return newTask
  })

  ipcMain.handle('tasks:update', async (_, task) => {
    const updated = updateTask(task)
    if (updated) {
      scheduleReminders(updated)
    }
    return updated
  })

  ipcMain.handle('tasks:delete', async (_, id: string) => {
    return deleteTask(id)
  })

  // Settings
  ipcMain.handle('settings:get', async () => {
    return getSettings()
  })

  ipcMain.handle('settings:update', async (_, settings) => {
    return updateSettings(settings)
  })

  // Notifications
  ipcMain.handle('notification:show', async (_, { title, body, sound }) => {
    showNotification(title, body, sound)
  })

  ipcMain.handle('notification:getNudgeConfig', async (_, task) => {
    return calculateNudgeConfig(task)
  })

  // AI - calls to Ollama
  ipcMain.handle('ai:query', async (_, { prompt, model }) => {
    const settings = getSettings()
    const ollamaUrl = settings.ollamaUrl || 'http://localhost:11434'
    const ollamaModel = model || settings.ollamaModel || 'mistral'

    try {
      const response = await fetch(`${ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          prompt,
          stream: false,
          format: 'json'
        })
      })

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.statusText}`)
      }

      const data = await response.json()
      return JSON.parse(data.response)
    } catch (error) {
      console.error('AI query failed:', error)
      return null
    }
  })

  // Window controls
  ipcMain.handle('window:minimize', () => mainWindow?.minimize())
  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.handle('window:close', () => mainWindow?.hide())
}

function showNotification(title: string, body: string, withSound: boolean = false) {
  const PUBLIC = getPublicPath()
  const notification = new Notification({
    title,
    body,
    icon: path.join(PUBLIC, 'icon.png'),
    silent: !withSound
  })

  notification.on('click', () => {
    mainWindow?.show()
  })

  notification.show()
}

function setupGlobalShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    mainWindow?.show()
    mainWindow?.webContents.send('quick-add-task')
  })
}

// Auto-start configuration
function setupAutoStart() {
  const settings = getSettings()
  app.setLoginItemSettings({
    openAtLogin: settings.autoStart,
    path: app.getPath('exe')
  })
}

app.whenReady().then(() => {
  initDatabase()
  createWindow()
  createTray()
  setupIPC()
  setupGlobalShortcuts()
  setupAutoStart()

  // Schedule reminders for all pending tasks
  const tasks = getTasks()
  tasks.forEach(task => {
    if (task.status !== 'completed') {
      scheduleReminders(task)
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Keep app running in tray on Windows
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on('before-quit', () => {
  isQuitting = true
  cancelAllReminders()
  globalShortcut.unregisterAll()
})
