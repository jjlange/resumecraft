import React from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, User, FileText, Bell, Settings } from 'lucide-react'
import { ScrollArea } from '../ui/scroll-area'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, ContextMenuSeparator } from '../ui/context-menu'
import { SettingsModal } from '../modals'
import { NewProjectModal } from '../modals'
import type { ThemeData } from '../../lib/themes'
import type { Session } from '../../lib/auth'
import type { Project } from '../../types/project'

interface Props {
  open: boolean
  sidebarPage: string | null
  setSidebarPage: (p: string | null) => void
  projects: Project[]
  activeProjectId: string | null
  setActiveProjectId: (id: string | null) => void
  selectedProjectIds: Set<string>
  setSelectedProjectIds: (fn: (prev: Set<string>) => Set<string>) => void
  renamingId: string | null
  setRenamingId: (id: string | null) => void
  renameValue: string
  setRenameValue: (v: string) => void
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  exportProject: (p: Project) => void
  newProjectOpen: boolean
  setNewProjectOpen: (v: boolean) => void
  createProject: (name: string) => void
  // Settings
  settingsOpen: boolean
  setSettingsOpen: (v: boolean) => void
  settingsSection: 'appearance' | 'account' | 'ai' | 'application'
  colorMode: 'light' | 'dark' | 'system'
  setColorMode: (v: 'light' | 'dark' | 'system') => void
  selectedTheme: ThemeData
  setSelectedTheme: (v: ThemeData) => void
  themes: ThemeData[]
  isDark: boolean
  uiFont: 'inter' | 'system' | 'lora' | 'mono'
  setUiFont: (v: 'inter' | 'system' | 'lora' | 'mono') => void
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

export function Sidebar(props: Props) {
  const { t } = useTranslation()
  const {
    open, sidebarPage, setSidebarPage,
    projects, activeProjectId, setActiveProjectId, selectedProjectIds, setSelectedProjectIds,
    renamingId, setRenamingId, renameValue, setRenameValue,
    updateProject, deleteProject, exportProject,
    newProjectOpen, setNewProjectOpen, createProject,
    settingsOpen, setSettingsOpen, settingsSection,
    colorMode, setColorMode, selectedTheme, setSelectedTheme, themes, isDark,
    uiFont, setUiFont, language, setLanguage, region, setRegion,
    onResetAppearance, defaultModel, setDefaultModel, customModels, setCustomModels,
    promptInitial, setPromptInitial, promptEdit, setPromptEdit,
    backend, setBackend, backendUrl, setBackendUrl,
    openaiKey, setOpenaiKey, anthropicKey, setAnthropicKey,
    session, setSession,
  } = props

  return (
    <aside className={`${open ? 'w-[260px]' : 'w-0'} flex-shrink-0 flex flex-col overflow-hidden transition-[width] duration-200 bg-background`}>
      {/* Header */}
      <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="px-3 pb-2">
        <div className="h-[38px]" />
        <button
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          onClick={() => setNewProjectOpen(true)}
          className="h-[30px] px-4 text-xs font-medium rounded-[8px] flex items-center gap-2 shadow-minimal bg-background text-foreground hover:bg-foreground/5 transition-colors w-full justify-start"
        >
          <Plus className="size-3.5 shrink-0 opacity-60" />
          <span className="flex-1 text-left">{t('newProject')}</span>
          <span className="text-[11px] text-muted-foreground/60 font-normal tracking-wide">⌘N</span>
        </button>
        <NewProjectModal open={newProjectOpen} onOpenChange={setNewProjectOpen} onCreate={createProject} />
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1">
        <div className="py-2">
            <nav className="px-3 space-y-0.5">
              <div
                onClick={() => setSidebarPage('profile')}
                className={`flex items-center px-1 py-1.5 rounded-md cursor-pointer ${sidebarPage === 'profile' ? 'bg-foreground/8 text-foreground' : 'hover:bg-foreground/5 text-foreground/80'}`}
              >
                <div className="flex items-center gap-2.5 text-sm">
                  <span className="text-muted-foreground"><User className="size-3.5" /></span>
                  {t('myProfile')}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between px-1 py-1.5 rounded-md">
                  <div className="flex items-center gap-2.5 text-sm text-foreground/80">
                    <span className="text-muted-foreground"><FileText className="size-3.5" /></span>
                    {t('cvs')}
                  </div>
                  <span className="text-xs text-muted-foreground/50">{projects.length || ''}</span>
                </div>
                {projects.length > 0 ? (
                  <div className="ml-4 pl-3 border-l border-foreground/10 space-y-0.5 mb-1">
                    {projects.map(p => (
                      <ContextMenu key={p.id}>
                        <ContextMenuTrigger asChild>
                          <div
                            onClick={(e) => {
                              if (e.metaKey) {
                                setSelectedProjectIds(prev => {
                                  const next = new Set(prev)
                                  next.has(p.id) ? next.delete(p.id) : next.add(p.id)
                                  return next
                                })
                              } else {
                                setSelectedProjectIds(() => new Set())
                                setActiveProjectId(p.id)
                                setSidebarPage(null)
                              }
                            }}
                            className={`flex items-center justify-between px-1 py-1.5 rounded-md cursor-pointer ${
                              selectedProjectIds.has(p.id)
                                ? 'bg-accent/15 text-foreground ring-1 ring-accent/30'
                                : sidebarPage === null && activeProjectId === p.id
                                ? 'bg-foreground/8 text-foreground'
                                : 'hover:bg-foreground/5 text-foreground/70'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 text-sm truncate min-w-0">
                              <span className="text-muted-foreground/60 shrink-0"><FileText className="size-3.5" /></span>
                              {renamingId === p.id ? (
                                <input
                                  autoFocus
                                  value={renameValue}
                                  onChange={e => setRenameValue(e.target.value)}
                                  onBlur={() => { if (renameValue.trim()) updateProject(p.id, { name: renameValue.trim() }); setRenamingId(null) }}
                                  onKeyDown={e => {
                                    if (e.key === 'Enter') { if (renameValue.trim()) updateProject(p.id, { name: renameValue.trim() }); setRenamingId(null) }
                                    if (e.key === 'Escape') setRenamingId(null)
                                    e.stopPropagation()
                                  }}
                                  onClick={e => e.stopPropagation()}
                                  className="bg-transparent outline-none border-b border-accent text-sm w-full"
                                />
                              ) : (
                                <span className="truncate">{p.name}</span>
                              )}
                            </div>
                          </div>
                        </ContextMenuTrigger>
                        <ContextMenuContent className="z-overlay w-44">
                          <ContextMenuItem onClick={() => { setRenamingId(p.id); setRenameValue(p.name) }}>{t('rename')}</ContextMenuItem>
                          <ContextMenuItem onClick={() => exportProject(p)} disabled={!p.html}>{t('exportPdf')}</ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem
                            onClick={() => { if (window.confirm(t('deleteConfirmSingle', { name: p.name }))) deleteProject(p.id) }}
                            className="text-destructive focus:text-destructive"
                          >
                            {t('delete')}
                          </ContextMenuItem>
                        </ContextMenuContent>
                      </ContextMenu>
                    ))}
                  </div>
                ) : (
                  <p className="ml-4 pl-3 text-xs text-muted-foreground/50 py-1">{t('noDocuments')}</p>
                )}
                {selectedProjectIds.size > 0 && (
                  <div className="mx-1 mt-1 px-2 py-1.5 rounded-md bg-foreground/5 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{t('selected', { count: selectedProjectIds.size })}</span>
                    <button
                      onClick={() => {
                        if (window.confirm(t('deleteConfirmMultiple', { count: selectedProjectIds.size }))) {
                          selectedProjectIds.forEach(id => deleteProject(id))
                          setSelectedProjectIds(() => new Set())
                        }
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      {t('delete')}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center px-1 py-1.5 rounded-md hover:bg-foreground/5 cursor-pointer">
                <div className="flex items-center gap-2.5 text-sm text-foreground/80">
                  <span className="text-muted-foreground"><Bell className="size-3.5" /></span>
                  {t('applications')}
                </div>
              </div>
            </nav>
          </div>
      </ScrollArea>

      {/* Settings */}
      <div className="px-2 pb-4 pt-1">
        <button
          onClick={() => setSettingsOpen(true)}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
        >
          <Settings className="size-3.5 shrink-0" />
          {t('settings')}
        </button>
        <SettingsModal
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          initialSection={settingsSection}
          colorMode={colorMode}
          setColorMode={setColorMode}
          selectedTheme={selectedTheme}
          setSelectedTheme={setSelectedTheme}
          themes={themes}
          isDark={isDark}
          uiFont={uiFont}
          setUiFont={setUiFont}
          language={language}
          setLanguage={setLanguage}
          region={region}
          setRegion={setRegion}
          onResetAppearance={onResetAppearance}
          defaultModel={defaultModel}
          setDefaultModel={setDefaultModel}
          customModels={customModels}
          setCustomModels={setCustomModels}
          promptInitial={promptInitial}
          setPromptInitial={setPromptInitial}
          promptEdit={promptEdit}
          setPromptEdit={setPromptEdit}
          backend={backend}
          setBackend={setBackend}
          backendUrl={backendUrl}
          setBackendUrl={setBackendUrl}
          openaiKey={openaiKey}
          setOpenaiKey={setOpenaiKey}
          anthropicKey={anthropicKey}
          setAnthropicKey={setAnthropicKey}
          session={session}
          setSession={setSession}
        />
      </div>
    </aside>
  )
}
