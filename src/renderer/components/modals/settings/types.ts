import type { ThemeData } from '../../../lib/themes'
export type { ThemeData }

export interface AIProps {
  defaultModel: string
  setDefaultModel: (v: string) => void
  customModels: string[]
  setCustomModels: (v: string[]) => void
  promptInitial: string
  setPromptInitial: (v: string) => void
  promptEdit: string
  setPromptEdit: (v: string) => void
  backend: 'ollama' | 'lmstudio' | 'openai' | 'anthropic'
  setBackend: (v: 'ollama' | 'lmstudio' | 'openai' | 'anthropic') => void
  backendUrl: string
  setBackendUrl: (v: string) => void
  openaiKey: string
  setOpenaiKey: (v: string) => void
  anthropicKey: string
  setAnthropicKey: (v: string) => void
}

export interface AppearanceProps {
  colorMode: 'light' | 'dark' | 'system'
  setColorMode: (mode: 'light' | 'dark' | 'system') => void
  selectedTheme: ThemeData
  setSelectedTheme: (theme: ThemeData) => void
  themes: ThemeData[]
  isDark: boolean
  uiFont: 'inter' | 'system' | 'lora' | 'mono'
  setUiFont: (font: 'inter' | 'system' | 'lora' | 'mono') => void
  language: string
  setLanguage: (v: string) => void
  region: string
  setRegion: (v: string) => void
  onReset: () => void
}
