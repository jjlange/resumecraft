import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from './lib/i18n'
import { OFFLINE_MODE } from './lib/env'
import { usePersistedState } from './lib/usePersistedState'
import { store } from './lib/store'
import { getSession, type Session } from './lib/auth'
import { themes, defaultThemeData, type ThemeData } from './lib/themes'
import { downloadPdf, toExportFilename } from './lib/downloadPdf'
import { getElectron } from './electron-api'
import { ChatView } from './components/ChatView'
import { MyProfilePage, type WorkEntry, type EducationEntry } from './components/MyProfilePage'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { PreviewPanel } from './components/layout/PreviewPanel'
import { PreviewDownloadButton } from './components/layout/PreviewDownloadButton'
import { FileText, Sparkles, Layout, Download } from 'lucide-react'
import { Toaster } from './components/ui/sonner'
import type { Project } from './types/project'



// ── App ───────────────────────────────────────────────────────────────────

export default function App() {
  const { t } = useTranslation()
  // Appearance
  const [colorMode, setColorMode] = usePersistedState<'light' | 'dark' | 'system'>('settings.colorMode', 'light')
  const [uiFont, setUiFont] = usePersistedState<'inter' | 'system' | 'lora' | 'mono'>('settings.uiFont', 'lora')
  const [region, setRegion] = usePersistedState<string>('settings.region', 'us')
  const [language, setLanguage] = usePersistedState<string>('settings.language', 'en')
  const [selectedTheme, setSelectedTheme] = usePersistedState<ThemeData>('settings.theme', defaultThemeData)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const isDark = colorMode === 'dark' || (colorMode === 'system' && systemDark)

  // AI
  const [defaultModel, setDefaultModel] = usePersistedState<string>('settings.defaultModel', 'qwen3:4b')
  const [customModels, setCustomModels] = usePersistedState<string[]>('settings.customModels', [])
  const [promptInitial, setPromptInitial] = usePersistedState<string>('settings.promptInitial', '')
  const [promptEdit, setPromptEdit] = usePersistedState<string>('settings.promptEdit', '')
  const [backend, setBackend] = usePersistedState<'ollama' | 'lmstudio' | 'openai' | 'anthropic'>('settings.backend', 'ollama')
  const [backendUrl, setBackendUrl] = usePersistedState<string>('settings.backendUrl', '')
  const [openaiKey, setOpenaiKey] = usePersistedState<string>('settings.openaiKey', '')
  const [anthropicKey, setAnthropicKey] = usePersistedState<string>('settings.anthropicKey', '')

  // Layout
  const [rightSidebarWidth, setRightSidebarWidth] = usePersistedState<number>('settings.rightSidebarWidth', 260)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [resizingPreview, setResizingPreview] = useState(false)


  // Projects
  const [projects, setProjects] = usePersistedState<Project[]>('projects', [])
  const [activeProjectId, setActiveProjectId] = usePersistedState<string | null>('activeProjectId', null)
  const [selectedProjectIds, setSelectedProjectIds] = useState<Set<string>>(new Set())
  const [sidebarPage, setSidebarPage] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [newProjectOpen, setNewProjectOpen] = useState(false)

  // Profile / onboarding
  const [profileName, setProfileName] = usePersistedState<string>('profile.name', '')
  const [profileTitle, setProfileTitle] = usePersistedState<string>('profile.title', '')
  const [profileLocation, setProfileLocation] = usePersistedState<string>('profile.location', '')
  const [profileWebsite, setProfileWebsite] = usePersistedState<string>('profile.website', '')
  const [profileBio, setProfileBio] = usePersistedState<string>('profile.bio', '')
  const [profileSkills, setProfileSkills] = usePersistedState<string[]>('profile.skills', [])
  const [profileWork, setProfileWork] = usePersistedState<WorkEntry[]>('profile.work', [])
  const [profileEducation, setProfileEducation] = usePersistedState<EducationEntry[]>('profile.education', [])

  // Settings modal
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<'appearance' | 'account' | 'ai' | 'application'>('appearance')

  useEffect(() => {
    getElectron()?.onOpenAbout(() => {
      setSettingsSection('application')
      setSettingsOpen(true)
    })
    getElectron()?.onNewProject(() => setNewProjectOpen(true))
  }, [])

  // Auth
  const [session, setSession] = useState<Session | null>(() => {
    try { return JSON.parse(localStorage.getItem('session') ?? 'null') } catch { return null }
  })
  const updateSession = (s: Session | null) => {
    setSession(s)
    if (s) {
      localStorage.setItem('session', JSON.stringify(s))
      localStorage.removeItem('session-signed-out')
    } else {
      localStorage.removeItem('session')
      localStorage.setItem('session-signed-out', '1')
    }
  }
  useEffect(() => {
    if (!OFFLINE_MODE && !localStorage.getItem('session-signed-out')) {
      getSession().then(s => { if (s !== undefined) updateSession(s) })
    }
  }, [])

  // System dark mode tracking
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Apply dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    ;getElectron()?.setTheme(colorMode === 'system' ? 'system' : isDark ? 'dark' : 'light')
  }, [isDark, colorMode])

  // Apply theme colors
  useEffect(() => {
    const root = document.documentElement
    const colors = isDark && selectedTheme.dark ? selectedTheme.dark : selectedTheme
    root.style.setProperty('--background', colors.background)
    root.style.setProperty('--foreground', colors.foreground)
    root.style.setProperty('--accent', colors.accent)
    root.style.setProperty('--info', colors.info)
    root.style.setProperty('--success', colors.success)
    root.style.setProperty('--destructive', colors.destructive)
    if (colors.foreground.startsWith('#')) {
      try {
        const r = parseInt(colors.foreground.slice(1, 3), 16)
        const g = parseInt(colors.foreground.slice(3, 5), 16)
        const b = parseInt(colors.foreground.slice(5, 7), 16)
        root.style.setProperty('--foreground-rgb', `${r}, ${g}, ${b}`)
      } catch {}
    }
  }, [isDark, selectedTheme])

  useEffect(() => { document.documentElement.setAttribute('data-font', uiFont) }, [uiFont])
  useEffect(() => { i18n.changeLanguage(language) }, [language])

  // Project helpers
  const activeProject = projects.find(p => p.id === activeProjectId) ?? null

  function createProject(name: string) {
    const project: Project = { id: crypto.randomUUID(), name, html: '', messages: [], createdAt: Date.now() }
    setProjects(prev => [project, ...prev])
    setActiveProjectId(project.id)
    setSidebarPage(null)
  }

  function updateProject(id: string, patch: Partial<Project>) {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p))
  }

  function deleteProject(id: string) {
    setProjects(prev => prev.filter(p => p.id !== id))
    if (activeProjectId === id) setActiveProjectId(null)
  }

  function exportProject(p: Project) {
    if (p.html) downloadPdf(p.html, toExportFilename(p.name))
  }

  const showRightSidebar = !!(activeProject && sidebarPage === null)

  return (
    <div className="flex h-full bg-foreground/5 text-foreground overflow-hidden select-none">

      <Sidebar
        open={sidebarOpen}
        sidebarPage={sidebarPage}
        setSidebarPage={setSidebarPage}
        projects={projects}
        activeProjectId={activeProjectId}
        setActiveProjectId={setActiveProjectId}
        selectedProjectIds={selectedProjectIds}
        setSelectedProjectIds={setSelectedProjectIds}
        renamingId={renamingId}
        setRenamingId={setRenamingId}
        renameValue={renameValue}
        setRenameValue={setRenameValue}
        updateProject={updateProject}
        deleteProject={deleteProject}
        exportProject={exportProject}
        newProjectOpen={newProjectOpen}
        setNewProjectOpen={setNewProjectOpen}
        createProject={createProject}
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
        settingsSection={settingsSection}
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
        onResetAppearance={() => { setColorMode('light'); setUiFont('lora'); setSelectedTheme(defaultThemeData) }}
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
        setSession={updateSession}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Topbar
          onAvatarClick={() => { setSettingsSection('account'); setSettingsOpen(true) }}
          hideAvatar={OFFLINE_MODE}
        />

        {sidebarPage === 'profile' ? (
          <div className="flex-1 overflow-hidden bg-background">
            <MyProfilePage
              profile={{
                name: profileName,
                title: profileTitle,
                location: profileLocation,
                website: profileWebsite,
                bio: profileBio
              }}
              setProfileName={setProfileName}
              setProfileTitle={setProfileTitle}
              setProfileLocation={setProfileLocation}
              setProfileWebsite={setProfileWebsite}
              setProfileBio={setProfileBio}
              skills={profileSkills}
              setSkills={setProfileSkills}
              work={profileWork}
              setWork={setProfileWork}
              education={profileEducation}
              setEducation={setProfileEducation}
            />
          </div>        ) : activeProject ? (
          <div className="flex-1 overflow-hidden bg-background">
            <ChatView
              project={activeProject}
              onUpdateProject={patch => updateProject(activeProject.id, patch)}
              defaultModel={defaultModel}
              customModels={customModels}
              promptInitial={promptInitial}
              promptEdit={promptEdit}
              backend={backend}
              backendUrl={backendUrl}
              openaiKey={openaiKey}
              anthropicKey={anthropicKey}
              profile={{
                name: profileName,
                title: profileTitle,
                location: profileLocation,
                website: profileWebsite,
                bio: profileBio
              }}
              />          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 text-center px-12 bg-background select-none">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold">{t('buildYourCv')}</h1>
              <p className="text-muted-foreground text-sm max-w-xs">{t('buildYourCvDesc')}</p>
            </div>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              <button
                onClick={() => setNewProjectOpen(true)}
                className="flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white text-sm font-medium rounded-xl px-4 py-2.5 transition-colors shadow-sm"
              >
                <FileText className="size-4" /> {t('newProjectBtn')}
              </button>
              <button
                onClick={() => { setSettingsSection('ai'); setSettingsOpen(true) }}
                className="flex items-center justify-center gap-2 bg-foreground/5 hover:bg-foreground/10 text-foreground text-sm font-medium rounded-xl px-4 py-2.5 transition-colors border border-foreground/10"
              >
                <Sparkles className="size-4 text-accent" /> {t('connectAi')}
              </button>
            </div>
            <div className="flex gap-8 text-muted-foreground/60">
              <div className="flex flex-col items-center gap-1.5">
                <Sparkles className="size-4" />
                <span className="text-xs">{t('aiSuggestions')}</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Layout className="size-4" />
                <span className="text-xs">{t('templates')}</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Download className="size-4" />
                <span className="text-xs">{t('pdfExport')}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right sidebar */}
      <aside
        style={{
          width: showRightSidebar ? rightSidebarWidth : 0,
          opacity: showRightSidebar ? 1 : 0,
          transition: resizingPreview ? 'none' : 'width 350ms ease, opacity 350ms ease',
          overflow: 'hidden',
        }}
        className="flex-shrink-0 flex flex-col bg-background relative"
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-[5px] cursor-col-resize z-10 group flex items-center justify-center"
          onMouseDown={(e) => {
            const startX = e.clientX
            const startWidth = rightSidebarWidth
            setResizingPreview(true)
            const onMove = (e: MouseEvent) => setRightSidebarWidth(Math.min(480, Math.max(180, startWidth - (e.clientX - startX))))
            const onUp = () => { setResizingPreview(false); document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp) }
            document.addEventListener('mousemove', onMove)
            document.addEventListener('mouseup', onUp)
          }}
        >
          <div className="w-px h-full bg-foreground/10 group-hover:bg-accent/60 group-hover:w-[2px] transition-all duration-150" />
        </div>
        <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="h-[38px] flex-shrink-0 border-b border-foreground/10 flex items-center justify-between px-3 ml-[3px]">
          <span className="text-[11px] font-semibold tracking-widest text-muted-foreground">{t('preview')}</span>
          <PreviewDownloadButton html={activeProject?.html ?? null} name={activeProject?.name ?? 'CV'} />
        </div>
        <PreviewPanel html={activeProject?.html ?? null} />
      </aside>

      <Toaster theme={isDark ? 'dark' : 'light'} position="bottom-right" />
    </div>
  )
}
