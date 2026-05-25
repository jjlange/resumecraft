const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electron', {
  send: (channel, ...args) => ipcRenderer.send(channel, ...args),
  setTheme: (theme) => ipcRenderer.send('set-theme', theme),
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  printToPdf: (html) => ipcRenderer.invoke('print-to-pdf', html),
  ollamaStream: (id, body, onChunk, onDone) => {
    ipcRenderer.on(`ollama-chunk-${id}`, (_, chunk) => onChunk(chunk))
    ipcRenderer.once(`ollama-done-${id}`, (_, err) => {
      ipcRenderer.removeAllListeners(`ollama-chunk-${id}`)
      onDone(err)
    })
    ipcRenderer.send('ollama-stream', { id, body })
  },
  ollamaAbort: (id) => ipcRenderer.send(`ollama-abort-${id}`),
  ollamaTags: (backend, baseUrl) => ipcRenderer.invoke('ollama-tags', backend, baseUrl),
  saveProjectFile: (projectId, filename, base64) => ipcRenderer.invoke('save-project-file', { projectId, filename, base64 }),
  readPrompt: (name) => ipcRenderer.invoke('read-prompt', name),
  writePrompt: (name, content) => ipcRenderer.invoke('write-prompt', { name, content }),
  authFetch: (path, method, body) => ipcRenderer.invoke('auth-fetch', { path, method, body }),
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  saveFile: (options) => ipcRenderer.invoke('save-file', options),
  onOpenAbout: (cb) => ipcRenderer.on('open-about', cb),
  onNewProject: (cb) => ipcRenderer.on('new-project', cb),
  resetToOnboarding: () => ipcRenderer.send('reset-to-onboarding'),
})
