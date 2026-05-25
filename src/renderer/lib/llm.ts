export type { ChatMessage } from './ollama'
export { listOllamaModels } from './ollama'
export { listLmStudioModels } from './lmstudio'

import { getElectron } from '../electron-api'
import { listOllamaModels } from './ollama'
import { listLmStudioModels } from './lmstudio'
import type { ChatMessage } from './ollama'

type Backend = 'ollama' | 'lmstudio' | 'openai' | 'anthropic'

export async function* streamChat(
  messages: ChatMessage[],
  model: string,
  backend: Backend,
  baseUrl: string,
  keys: { openai?: string; anthropic?: string },
  abortRef?: { current: boolean }
): AsyncGenerator<string> {
  const electron = getElectron()
  if (!electron?.ollamaStream) throw new Error('AI connection failed')

  const id = Date.now().toString()
  const chunks: string[] = []
  let done = false
  let error: string | undefined

  electron.ollamaStream(id, { 
    model, 
    messages, 
    backend, 
    baseUrl,
    apiKey: backend === 'openai' ? keys.openai : backend === 'anthropic' ? keys.anthropic : undefined
  }, chunk => chunks.push(chunk), err => { done = true; error = err })

  while (true) {
    if (abortRef?.current) { electron.ollamaAbort?.(id); break }
    if (chunks.length > 0) yield chunks.shift()!
    else if (done) { if (error && error !== 'aborted') throw new Error(error); break }
    else await new Promise(r => setTimeout(r, 10))
  }
}

export function listModels(backend: Backend, baseUrl: string): Promise<string[]> {
  if (backend === 'openai') return Promise.resolve(['gpt-4o', 'gpt-4o-mini', 'o1-preview', 'o1-mini'])
  if (backend === 'anthropic') return Promise.resolve(['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest', 'claude-3-opus-latest'])
  return backend === 'lmstudio' ? listLmStudioModels(baseUrl) : listOllamaModels(baseUrl)
}
