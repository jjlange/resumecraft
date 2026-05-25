import { getElectron } from '../electron-api'
import type { ChatMessage } from './ollama'

export async function* streamLmStudio(
  messages: ChatMessage[],
  model: string,
  baseUrl: string,
  abortRef?: { current: boolean }
): AsyncGenerator<string> {
  const electron = getElectron()
  if (!electron?.ollamaStream) throw new Error('Failed to connect to LM Studio')

  const id = Date.now().toString()
  const chunks: string[] = []
  let done = false
  let error: string | undefined

  electron.ollamaStream(id, { model, messages, backend: 'lmstudio', baseUrl }, chunk => chunks.push(chunk), err => { done = true; error = err })

  while (true) {
    if (abortRef?.current) { electron.ollamaAbort?.(id); break }
    if (chunks.length > 0) yield chunks.shift()!
    else if (done) { if (error && error !== 'aborted') throw new Error(error); break }
    else await new Promise(r => setTimeout(r, 10))
  }
}

export async function listLmStudioModels(baseUrl: string): Promise<string[]> {
  try {
    const ipc = getElectron()?.ollamaTags
    const raw = ipc ? await ipc('lmstudio', baseUrl) : await fetch(`${baseUrl}/v1/models`).then(r => r.text())
    return (JSON.parse(raw).data ?? []).map((m: { id: string }) => m.id)
  } catch { return [] }
}
