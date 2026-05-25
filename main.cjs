const { app, BrowserWindow, shell, nativeTheme, ipcMain, Menu, dialog } = require('electron')
const path = require('path')
const isDev = !app.isPackaged

app.setName('ResumeCraft')
if (isDev) app.setVersion(require('./package.json').version)

app.commandLine.appendSwitch('disable-features', 'AutofillServerCommunication')

// ── Local store ────────────────────────────────────────────────────────────

// Default to light so macOS correctly contrasts traffic lights against the background
nativeTheme.themeSource = 'light'

// ── IPC Handlers ───────────────────────────────────────────────────────────

ipcMain.handle('show-save-dialog', async (event, { defaultPath }) => {
  console.log('IPC: show-save-dialog called', { defaultPath })
  try {
    const win = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getFocusedWindow()
    const baseDir = app.getPath('home')
    const downloadsDir = path.join(baseDir, 'Downloads')
    
    let finalDefaultPath = path.join(baseDir, defaultPath)
    const fs = require('fs')
    if (fs.existsSync(downloadsDir)) {
      finalDefaultPath = path.join(downloadsDir, defaultPath)
    }

    console.log('IPC: showing save dialog', { finalDefaultPath })
    const result = await dialog.showSaveDialog(win, {
      defaultPath: finalDefaultPath,
      filters: [{ name: 'PDF Files', extensions: ['pdf'] }, { name: 'All Files', extensions: ['*'] }]
    })
    console.log('IPC: save dialog result', { canceled: result.canceled, filePath: result.filePath })
    return result
  } catch (err) {
    console.error('IPC: show-save-dialog error:', err)
    throw err
  }
})

ipcMain.handle('save-file', async (_, { filePath, base64, content }) => {
  console.log('IPC: save-file called', { filePath })
  try {
    const fs = require('fs')
    const data = base64 ? Buffer.from(base64, 'base64') : content
    fs.writeFileSync(filePath, data)
    console.log('IPC: file saved successfully')
  } catch (err) {
    console.error('IPC: save-file error:', err)
    throw err
  }
})

function createOnboardingWindow() {
  const win = new BrowserWindow({
    width: 600,
    height: 600,
    resizable: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
      webSecurity: false,
      devTools: isDev,
    },
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 12, y: 12 },
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#09090b' : '#faf9fb',
  })

  if (isDev) {
    win.loadURL('http://localhost:5173/onboarding.html')
  } else {
    win.loadFile(path.join(__dirname, 'dist/onboarding.html'))
  }

  win.webContents.on('did-finish-load', () => {
    win.webContents.setZoomFactor(1)
    win.webContents.setVisualZoomLevelLimits(1, 1)
  })

  win.webContents.on('before-input-event', (event, input) => {
    if (input.meta && ['+', '-', '=', '_', '0'].includes(input.key)) {
      event.preventDefault()
    }
  })

  win.on('closed', () => {
    // Only create main window after onboarding is closed
    const fs = require('fs')
    if (fs.existsSync(path.join(app.getPath('userData'), '.onboarded'))) {
      createWindow()
    }
  })

  return win
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
      webSecurity: false,
      devTools: isDev,
    },
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 12, y: 12 },
    backgroundColor: '#faf9fb',
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, 'dist/index.html'))
  }

  // Force traffic lights to stay visible when window loses focus
  win.on('blur', () => {
    win.setWindowButtonVisibility(true)
  })
  win.on('focus', () => {
    win.setWindowButtonVisibility(true)
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  win.webContents.on('context-menu', (_, params) => {
    const hasSelection = !!params.selectionText
    const isEditable = params.isEditable
    if (!hasSelection && !isEditable) return
    const items = []
    if (isEditable) {
      items.push({ label: 'Paste', role: 'paste', enabled: params.editFlags.canPaste })
    }
    if (hasSelection) {
      items.push({ label: 'Copy', role: 'copy', enabled: params.editFlags.canCopy })
      items.push({ label: 'Share', role: 'shareMenu', sharingItem: { texts: [params.selectionText] } })
    }
    Menu.buildFromTemplate(items).popup({ window: win })
  })
}

ipcMain.on('set-theme', (_, theme) => {
  nativeTheme.themeSource = theme // 'light' | 'dark' | 'system'
})

ipcMain.on('reset-to-onboarding', () => {
  const fs = require('fs')
  try { fs.unlinkSync(path.join(app.getPath('userData'), '.onboarded')) } catch {}
  BrowserWindow.getAllWindows().forEach(w => w.close())
  createOnboardingWindow()
})

ipcMain.handle('get-app-info', () => ({
  name: app.getName(),
  version: app.getVersion(),
  electronVersion: process.versions.electron ?? '',
  chromeVersion: process.versions.chrome ?? '',
  nodeVersion: process.versions.node ?? '',
  platform: process.platform,
  isPackaged: app.isPackaged,
}))

ipcMain.on('ollama-stream', (event, { id, body }) => {
  const http = require('http')
  const https = require('https')
  const { backend = 'ollama', baseUrl, model, messages, apiKey } = body

  let url, headers = { 'Content-Type': 'application/json' }, payload

  if (backend === 'openai') {
    url = new URL('https://api.openai.com/v1/chat/completions')
    headers['Authorization'] = `Bearer ${apiKey}`
    payload = JSON.stringify({ model, messages, stream: true, max_completion_tokens: 4096 })
  } else if (backend === 'anthropic') {
    url = new URL('https://api.anthropic.com/v1/messages')
    headers['x-api-key'] = apiKey
    headers['anthropic-version'] = '2023-06-01'
    const system = messages.find(m => m.role === 'system')?.content
    const userMessages = messages.filter(m => m.role !== 'system')
    payload = JSON.stringify({ model, messages: userMessages, system, max_tokens: 4096, stream: true })
  } else if (backend === 'lmstudio') {
    url = new URL(`${baseUrl || 'http://localhost:1234'}/v1/chat/completions`)
    payload = JSON.stringify({ model, messages, stream: true, max_tokens: 4096, thinking: { type: 'disabled' } })
  } else {
    url = new URL(`${baseUrl || 'http://localhost:11434'}/api/chat`)
    payload = JSON.stringify({ model, messages, stream: true })
  }

  const lib = url.protocol === 'https:' ? https : http
  const req = lib.request({
    hostname: url.hostname, port: url.port || (url.protocol === 'https:' ? 443 : 80),
    path: url.pathname + url.search, method: 'POST', headers,
  }, (res) => {
    let buffer = ''
    
    const processLine = (line) => {
      const trimmed = line.trim()
      if (!trimmed) return
      try {
        if (backend === 'anthropic') {
          if (trimmed.startsWith('data: ')) {
            const json = JSON.parse(trimmed.slice(6))
            if (json.type === 'content_block_delta') {
              const content = json.delta?.text
              if (content) event.sender.send(`ollama-chunk-${id}`, content)
            } else if (json.type === 'message_stop') {
              event.sender.send(`ollama-done-${id}`)
            }
          }
        } else {
          const raw = trimmed.startsWith('data: ') ? trimmed.slice(6) : trimmed
          if (raw === '[DONE]') { event.sender.send(`ollama-done-${id}`); return true }
          const json = JSON.parse(raw)
          const content = (backend === 'openai' || backend === 'lmstudio') 
            ? json.choices?.[0]?.delta?.content 
            : json.message?.content
          if (content) event.sender.send(`ollama-chunk-${id}`, content)
          if (json.done || json.choices?.[0]?.finish_reason === 'stop') {
            event.sender.send(`ollama-done-${id}`)
            return true
          }
        }
      } catch (err) {
        // Partial JSON or unrelated data, ignore
      }
      return false
    }

    res.on('data', chunk => {
      buffer += chunk.toString()
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      
      for (const line of lines) {
        if (processLine(line)) return
      }
    })
    res.on('end', () => {
      if (buffer) processLine(buffer)
      event.sender.send(`ollama-done-${id}`)
    })
  })
  req.on('error', (e) => event.sender.send(`ollama-done-${id}`, e.message))
  req.write(payload)
  req.end()

  ipcMain.once(`ollama-abort-${id}`, () => {
    req.destroy()
    event.sender.send(`ollama-done-${id}`, 'aborted')
  })
})

ipcMain.handle('ollama-fetch', async (_, { path, body }) => {
  const http = require('http')
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body)
    const req = http.request({
      hostname: 'localhost',
      port: 11434,
      path,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => {
      let result = ''
      res.on('data', chunk => result += chunk)
      res.on('end', () => resolve(result))
    })
    req.on('error', reject)
    req.write(data)
    req.end()
  })
})

ipcMain.handle('ollama-tags', async (_, backend = 'ollama', baseUrl = 'http://localhost:11434') => {
  const http = require('http')
  const https = require('https')
  const path = backend === 'lmstudio' ? '/v1/models' : '/api/tags'
  const url = new URL(`${baseUrl}${path}`)
  const lib = url.protocol === 'https:' ? https : http
  return new Promise((resolve, reject) => {
    lib.get(url.toString(), (res) => {
      let result = ''
      res.on('data', chunk => result += chunk)
      res.on('end', () => resolve(result))
    }).on('error', reject)
  })
})

ipcMain.handle('print-to-pdf', async (event, html) => {
  console.log('IPC: print-to-pdf called', { htmlLength: html.length })
  let win = null
  try {
    // Inject consistent A4 page sizing
    const clipped = html.replace('</head>', `<style>
      @page { size: A4; margin: 12mm; }
      body { margin: 0; padding: 0; }
    </style></head>`)
    
    win = new BrowserWindow({
      show: false,
      webPreferences: {
        offscreen: true,
        contextIsolation: true,
        nodeIntegration: false
      }
    })

    // Use a blank page first
    await win.loadURL('about:blank')
    
    // Inject the HTML content using executeJavaScript to avoid data URL limits
    // We wrap it in a function to handle potential encoding issues
    const script = `document.open(); document.write(${JSON.stringify(clipped)}); document.close();`
    await win.webContents.executeJavaScript(script)

    // Wait for content to render (images, etc)
    await new Promise(r => setTimeout(r, 1000))
    
    const pdf = await win.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0, right: 0, bottom: 0, left: 0 } // Margins are handled by @page CSS
    })
    
    return pdf.toString('base64')
  } catch (err) {
    console.error('print-to-pdf error:', err)
    throw err
  } finally {
    if (win) win.destroy()
  }
})

ipcMain.handle('read-prompt', async (_, name) => {
  const fs = require('fs')
  const filePath = path.join(app.getPath('userData'), 'prompts', `${name}.md`)
  if (!fs.existsSync(filePath)) return null
  return fs.readFileSync(filePath, 'utf8')
})

ipcMain.handle('write-prompt', async (_, { name, content }) => {
  const fs = require('fs')
  const dir = path.join(app.getPath('userData'), 'prompts')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, `${name}.md`), content, 'utf8')
})

ipcMain.handle('save-project-file', async (_, { projectId, filename, base64 }) => {
  const fs = require('fs')
  const dir = path.join(app.getPath('userData'), 'projects', projectId, 'assets')
  fs.mkdirSync(dir, { recursive: true })
  const filePath = path.join(dir, filename)
  fs.writeFileSync(filePath, Buffer.from(base64, 'base64'))
  return filePath
})

let sessionCookie = ''

// Persist cookie across restarts
const cookiePath = path.join(app.getPath('userData'), 'session.cookie')
try { sessionCookie = require('fs').readFileSync(cookiePath, 'utf8') } catch {}

function saveSessionCookie(value) {
  sessionCookie = value
  require('fs').writeFileSync(cookiePath, value, 'utf8')
}

ipcMain.handle('auth-fetch', async (_, { path: reqPath, method, body }) => {
  const https = require('https')
  const apiBase = process.env.APP_API_BASE_URL || 'https://www.vultrx.com'
  const apiHostname = new URL(apiBase).hostname
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null
    const req = https.request({
      hostname: apiHostname,
      path: reqPath,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Origin': apiBase,
        'Referer': apiBase + '/',
        'User-Agent': 'Mozilla/5.0',
        ...(sessionCookie ? { 'Cookie': sessionCookie } : {}),
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
      },
    }, (res) => {
      const setCookie = res.headers['set-cookie']
      if (setCookie) saveSessionCookie(setCookie.map(c => c.split(';')[0]).join('; '))
      let result = ''
      res.on('data', chunk => result += chunk)
      res.on('end', () => {
        console.log('[auth-fetch]', method, reqPath, res.statusCode)
        resolve({ status: res.statusCode, body: result })
      })
    })
    req.on('error', reject)
    if (data) req.write(data)
    req.end()
  })
})

ipcMain.handle('check-onboarding-needed', async () => {
  const fs = require('fs')
  const storePath = path.join(app.getPath('userData'), 'store.json')
  try {
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8'))
    return !store['profile.name']
  } catch {
    return true
  }
})

ipcMain.on('onboarding-complete', () => {
  const onboardingWin = BrowserWindow.getAllWindows().find(w => w.getSize()[0] === 600)
  if (onboardingWin) {
    const fs = require('fs')
    fs.writeFileSync(path.join(app.getPath('userData'), '.onboarded'), '1')
    onboardingWin.close()
  }
})

ipcMain.handle('check-for-updates', async () => {
  // Placeholder until a release channel / electron-updater is wired up.
  return {
    updateAvailable: false,
    latestVersion: app.getVersion(),
    message: 'You are on the latest version.',
  }
})

app.whenReady().then(async () => {
  const getWin = () => BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]

  // Check if onboarding is needed
  const fs = require('fs')
  const needsOnboarding = !fs.existsSync(path.join(app.getPath('userData'), '.onboarded'))

  if (needsOnboarding) {
    createOnboardingWindow()
  } else {
    createWindow()
  }

  const template = Menu.getApplicationMenu().items.map(item => {
    if (item.role === 'appmenu' || item.label === app.getName()) {
      return {
        label: app.getName(),
        submenu: item.submenu.items.map(sub => {
          if (sub.role === 'about') return { label: `About ${app.getName()}`, click: () => getWin()?.webContents.send('open-about') }
          return { label: sub.label, role: sub.role, type: sub.type, accelerator: sub.accelerator, visible: sub.visible }
        }),
      }
    }
    if (item.label === 'View') {
      return {
        label: 'View',
        submenu: item.submenu.items
          .filter(sub => !['zoomin', 'zoomout', 'resetzoom'].includes(sub.role))
          .map(sub => {
            if (['toggledevtools', 'reload', 'forcereload'].includes(sub.role)) return { ...sub, visible: isDev }
            return { label: sub.label, role: sub.role, type: sub.type, accelerator: sub.accelerator }
          }),
      }
    }
    if (item.label === 'File') {
      return {
        label: 'File',
        submenu: [
          { label: 'New Project', accelerator: 'CmdOrCtrl+N', click: () => getWin()?.webContents.send('new-project') },
          { type: 'separator' },
          ...item.submenu.items.map(sub => ({ label: sub.label, role: sub.role, type: sub.type, accelerator: sub.accelerator })),
        ],
      }
    }
    return item
  })

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))

  if (isDev && process.platform === 'darwin') {
    app.dock.setIcon(path.join(__dirname, 'assets/icon.png'))
  }
  if (process.platform === 'darwin') {
    app.dock.setMenu(Menu.buildFromTemplate([
      { label: 'New Project', click: () => getWin()?.webContents.send('new-project') },
    ]))
  }
  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const fs = require('fs')
      if (fs.existsSync(path.join(app.getPath('userData'), '.onboarded'))) {
        createWindow()
      } else {
        createOnboardingWindow()
      }
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
