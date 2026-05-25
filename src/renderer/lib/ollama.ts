import { getElectron } from '../electron-api'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  images?: string[]
}

export async function* streamOllama(
  messages: ChatMessage[],
  model: string,
  baseUrl: string,
  abortRef?: { current: boolean }
): AsyncGenerator<string> {
  const electron = getElectron()
  if (!electron?.ollamaStream) throw new Error('Failed to connect to Ollama')

  const id = Date.now().toString()
  const chunks: string[] = []
  let done = false
  let error: string | undefined

  electron.ollamaStream(id, { model, messages, backend: 'ollama', baseUrl }, chunk => chunks.push(chunk), err => { done = true; error = err })

  while (true) {
    if (abortRef?.current) { electron.ollamaAbort?.(id); break }
    if (chunks.length > 0) yield chunks.shift()!
    else if (done) { if (error && error !== 'aborted') throw new Error(error); break }
    else await new Promise(r => setTimeout(r, 10))
  }
}

export async function listOllamaModels(baseUrl: string): Promise<string[]> {
  try {
    const ipc = getElectron()?.ollamaTags
    const raw = ipc ? await ipc('ollama', baseUrl) : await fetch(`${baseUrl}/api/tags`).then(r => r.text())
    return (JSON.parse(raw).models ?? []).map((m: { name: string }) => m.name)
  } catch { return [] }
}
