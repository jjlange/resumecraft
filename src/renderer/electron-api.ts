export interface AppInfo {
  name: string
  version: string
  electronVersion: string
  chromeVersion: string
  nodeVersion: string
  platform: string
  isPackaged: boolean
}

export interface CheckForUpdatesResult {
  updateAvailable: boolean
  latestVersion?: string
  message?: string
}

export interface ElectronAPI {
  setTheme: (theme: string) => void
  getAppInfo: () => Promise<AppInfo>
  checkForUpdates: () => Promise<CheckForUpdatesResult>
  printToPdf: (html: string) => Promise<string>
  ollamaStream: (
    id: string,
    body: { model: string; messages: unknown[]; backend: string; baseUrl: string },
    onChunk: (chunk: string) => void,
    onDone: (err?: string) => void
  ) => void
  ollamaAbort: (id: string) => void
  ollamaTags: (backend: string, baseUrl: string) => Promise<string>
  saveProjectFile: (projectId: string, filename: string, base64: string) => Promise<string>
  readPrompt: (name: string) => Promise<string>
  writePrompt: (name: string, content: string) => Promise<void>
  authFetch: (path: string, method: string, body?: unknown) => Promise<{ status: number; body: string }>
  showSaveDialog: (options: { defaultPath: string }) => Promise<{ filePath?: string; canceled: boolean }>
  saveFile: (options: { filePath: string; base64?: string; content?: string }) => Promise<void>
  onOpenAbout: (cb: () => void) => void
  onNewProject: (cb: () => void) => void
  resetToOnboarding: () => void
}

export function getElectron(): ElectronAPI {
  return (window as any).electron as ElectronAPI
}
