import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppWindow, Palette, Sparkles, UserRound, X as XIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogClose } from '../ui/dialog'
import { AISection, AppearanceSection, ApplicationSection, MyAccountSection } from './settings'
import type { ThemeData } from './settings'
import type { Session } from '../../lib/auth'

// ─── Section registry ──────────────────────────────────────────────────────
// Add new sections here. Each entry appears in the left sidebar automatically.

import { OFFLINE_MODE } from '../../lib/env'

const SECTIONS = [
  {
    id: 'appearance' as const,
    icon: Palette,
    labelKey: 'appearance',
    descKey: 'appearanceDesc',
  },
  ...(!OFFLINE_MODE ? [{
    id: 'account' as const,
    icon: UserRound,
    labelKey: 'account',
    descKey: 'accountDesc',
  }] : []),
  {
    id: 'ai' as const,
    icon: Sparkles,
    labelKey: 'ai',
    descKey: 'aiDesc',
  },
  {
    id: 'application' as const,
    icon: AppWindow,
    labelKey: 'application',
    descKey: 'applicationDesc',
  },
] as const

type SectionId = 'appearance' | 'account' | 'ai' | 'application'

// ─── Props ─────────────────────────────────────────────────────────────────

interface SettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialSection?: SectionId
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
  onResetAppearance: () => void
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
  session: Session | null
  setSession: (s: Session | null) => void
}

// ─── Component ─────────────────────────────────────────────────────────────

export function SettingsModal({
  open,
  onOpenChange,
  initialSection = 'appearance',
  colorMode,
  setColorMode,
  selectedTheme,
  setSelectedTheme,
  themes,
  isDark,
  uiFont, setUiFont,
  language, setLanguage,
  region, setRegion,
  onResetAppearance,
  defaultModel, setDefaultModel,
  customModels, setCustomModels,
  promptInitial, setPromptInitial,
  promptEdit, setPromptEdit,
  backend, setBackend,
  backendUrl, setBackendUrl,
  openaiKey, setOpenaiKey,
  anthropicKey, setAnthropicKey,
  session, setSession,
}: SettingsModalProps) {
  const [activeSection, setActiveSection] = useState<SectionId>(initialSection)
  const { t } = useTranslation()

  React.useEffect(() => {
    if (open) setActiveSection(initialSection)
  }, [open, initialSection])

  const activeMeta = SECTIONS.find(s => s.id === activeSection)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-4xl p-0 gap-0 overflow-hidden h-[680px] max-h-[90vh]">
        <div className="flex h-full w-full min-h-0">
          {/* ── Left sidebar ─────────────────────────────────────────── */}
          <div className="w-[220px] shrink-0 flex flex-col px-3 py-5 bg-background h-full min-h-0">
            <h2 className="text-base font-semibold mb-3 px-2">{t('settingsTitle')}</h2>
            <nav className="flex flex-col gap-0.5">
              {SECTIONS.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full rounded-lg text-left transition-colors ${
                    activeSection === item.id
                      ? 'bg-foreground/5'
                      : 'hover:bg-foreground/3'
                  }`}
                >
                  <div className="flex items-start gap-3 px-3 py-2">
                    <item.icon className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium leading-tight">{t(item.labelKey)}</div>
                      <div className="text-xs text-muted-foreground mt-px">{t(item.descKey)}</div>
                    </div>
                  </div>
                </button>
              ))}
            </nav>
          </div>

          {/* ── Right panel ──────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col h-full p-2">
            <div className="flex flex-1 min-h-0 flex-col w-full rounded-xl bg-foreground/5" style={{overflow: 'clip'}}>
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-6 pt-3 pb-2.5 shrink-0">
              <h2 className="min-w-0 text-sm text-muted-foreground leading-tight">
                {activeMeta ? t(activeMeta.labelKey) : ''}
              </h2>
              <DialogClose className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 rounded-md p-1.5 -mr-1 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring shrink-0">
                <XIcon className="size-4" />
              </DialogClose>
            </div>

            {/* Section content */}
            <div className="flex-1 min-h-0 overflow-y-auto scroll-smooth px-6 pb-4">
              {activeSection === 'appearance' && (
                <AppearanceSection
                  colorMode={colorMode}
                  setColorMode={setColorMode}
                  selectedTheme={selectedTheme}
                  setSelectedTheme={setSelectedTheme}
                  themes={themes}
                  isDark={isDark}
                  uiFont={uiFont} setUiFont={setUiFont}
                  language={language} setLanguage={setLanguage}
                  region={region} setRegion={setRegion}
                  onReset={onResetAppearance}
                />
              )}
              {activeSection === 'account' && <MyAccountSection session={session} setSession={setSession} />}
              {activeSection === 'ai' && <AISection defaultModel={defaultModel} setDefaultModel={setDefaultModel} customModels={customModels} setCustomModels={setCustomModels} promptInitial={promptInitial} setPromptInitial={setPromptInitial} promptEdit={promptEdit} setPromptEdit={setPromptEdit} backend={backend} setBackend={setBackend} backendUrl={backendUrl} setBackendUrl={setBackendUrl} openaiKey={openaiKey} setOpenaiKey={setOpenaiKey} anthropicKey={anthropicKey} setAnthropicKey={setAnthropicKey} />}
              {activeSection === 'application' && <ApplicationSection />}
            </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
