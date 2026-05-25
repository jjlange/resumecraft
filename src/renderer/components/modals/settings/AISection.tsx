import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, X, Save } from 'lucide-react'
import { Separator } from '../../ui/separator'
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
import { toast } from 'sonner'
import type { AIProps } from './types'
import { getElectron } from '../../../electron-api'

const BUILTIN_MODELS = ['qwen3:4b', 'gpt-oss:20b', 'llama3.2', 'mistral']

export function AISection({ defaultModel, setDefaultModel, customModels, setCustomModels, promptInitial, setPromptInitial, promptEdit, setPromptEdit, backend, setBackend, backendUrl, setBackendUrl, openaiKey, setOpenaiKey, anthropicKey, setAnthropicKey }: AIProps) {
  const { t } = useTranslation()
  const [newModel, setNewModel] = useState('')

  const allModels = [...BUILTIN_MODELS, ...customModels]

  function addModel() {
    const m = newModel.trim()
    if (!m || allModels.includes(m)) return
    setCustomModels([...customModels, m])
    setNewModel('')
  }

  function removeModel(m: string) {
    setCustomModels(customModels.filter(c => c !== m))
    if (defaultModel === m) setDefaultModel(BUILTIN_MODELS[0])
  }

  async function savePrompt(name: string, content: string) {
    const write = getElectron()?.writePrompt
    if (write) await write(name, content)
    toast(`${name}.md saved`)
  }

  return (
    <div className="pt-4 space-y-5">
      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('aiBackend')}</h3>
        <div className="bg-background rounded-xl overflow-hidden">
          <div className="px-4 py-3 space-y-1.5">
            <span className="text-sm text-muted-foreground">{t('aiProvider')}</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(['ollama', 'lmstudio', 'openai', 'anthropic'] as const).map(b => (
                <button key={b} onClick={() => setBackend(b)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${backend === b ? 'bg-accent/15 text-accent border border-accent/30' : 'bg-foreground/5 text-muted-foreground hover:text-foreground hover:bg-foreground/10'}`}>
                  {b === 'ollama' ? 'Ollama' : b === 'lmstudio' ? 'LM Studio' : b === 'openai' ? 'OpenAI' : 'Anthropic'}
                </button>
              ))}
            </div>
          </div>
          <Separator />
          {(backend === 'ollama' || backend === 'lmstudio') && (
            <div className="px-4 py-3 space-y-1.5">
              <span className="text-sm text-muted-foreground">{t('aiBaseUrl')}</span>
              <Input
                value={backendUrl}
                onChange={e => setBackendUrl(e.target.value)}
                placeholder={backend === 'lmstudio' ? 'http://localhost:1234' : 'http://localhost:11434'}
                className="h-8 text-xs font-mono"
              />
            </div>
          )}
          {backend === 'openai' && (
            <div className="px-4 py-3 space-y-1.5">
              <span className="text-sm text-muted-foreground">{t('aiApiKey')}</span>
              <Input type="password" value={openaiKey} onChange={e => setOpenaiKey(e.target.value)} placeholder="sk-..." className="h-8 text-xs font-mono" />
            </div>
          )}
          {backend === 'anthropic' && (
            <div className="px-4 py-3 space-y-1.5">
              <span className="text-sm text-muted-foreground">{t('aiApiKey')}</span>
              <Input type="password" value={anthropicKey} onChange={e => setAnthropicKey(e.target.value)} placeholder="sk-ant-..." className="h-8 text-xs font-mono" />
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('aiModel')}</h3>
        <div className="bg-background rounded-xl overflow-hidden">
          <div className="px-4 py-3 space-y-1.5">
            <span className="text-sm text-muted-foreground">{t('aiDefaultModel')}</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {allModels.map(m => (
                <button
                  key={m}
                  onClick={() => setDefaultModel(m)}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    defaultModel === m
                      ? 'bg-accent/15 text-accent border border-accent/30'
                      : 'bg-foreground/5 text-muted-foreground hover:text-foreground hover:bg-foreground/10'
                  }`}
                >
                  {m}
                  {customModels.includes(m) && (
                    <X className="size-3 opacity-50 hover:opacity-100" onClick={e => { e.stopPropagation(); removeModel(m) }} />
                  )}
                </button>
              ))}
            </div>
          </div>
          <Separator />
          <div className="px-4 py-3 space-y-1.5">
            <span className="text-sm text-muted-foreground">{t('aiAddCustomModel')}</span>
            <div className="flex gap-2">
              <Input
                value={newModel}
                onChange={e => setNewModel(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addModel()}
                placeholder={t('aiCustomModelPlaceholder')}
                className="h-8 text-xs"
              />
              <Button size="sm" variant="outline" onClick={addModel} disabled={!newModel.trim()}>
                <Plus className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('aiSystemPrompts')}</h3>
        <div className="bg-background rounded-xl overflow-hidden space-y-0">
          <div className="px-4 py-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{t('aiInitialPrompt')}</span>
              <button onClick={() => savePrompt('prompt-initial', promptInitial)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <Save className="size-3" /> {t('aiSaveMd')}
              </button>
            </div>
            <textarea
              value={promptInitial}
              onChange={e => setPromptInitial(e.target.value)}
              placeholder={t('aiPromptPlaceholder')}
              rows={5}
              className="w-full bg-foreground/5 rounded-lg text-xs text-foreground placeholder:text-muted-foreground/40 resize-y outline-none px-3 py-2 leading-relaxed"
            />
          </div>
          <Separator />
          <div className="px-4 py-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{t('aiEditPrompt')}</span>
              <button onClick={() => savePrompt('prompt-edit', promptEdit)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <Save className="size-3" /> {t('aiSaveMd')}
              </button>
            </div>
            <textarea
              value={promptEdit}
              onChange={e => setPromptEdit(e.target.value)}
              placeholder={t('aiPromptPlaceholder')}
              rows={5}
              className="w-full bg-foreground/5 rounded-lg text-xs text-foreground placeholder:text-muted-foreground/40 resize-y outline-none px-3 py-2 leading-relaxed"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('aiPrivacy')}</h3>
        <div className="bg-background rounded-xl px-4 py-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {backend === 'openai' || backend === 'anthropic'
              ? t('aiPrivacyCloud', { backend: backend === 'openai' ? 'OpenAI' : 'Anthropic' })
              : t('aiPrivacyLocal', { backend: backend === 'lmstudio' ? 'LM Studio' : 'Ollama' })}
          </p>
        </div>
      </div>
    </div>
  )
}
