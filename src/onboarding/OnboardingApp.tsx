import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, User, Briefcase, Palette, Sun, Moon, Monitor, CircleCheck } from 'lucide-react'
import { Button } from '../renderer/components/ui/button'
import { Input } from '../renderer/components/ui/input'
import { Label } from '../renderer/components/ui/label'
import { Textarea } from '../renderer/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../renderer/components/ui/select'
import { getElectron } from '../renderer/electron-api'
import { store } from '../renderer/lib/store'
import i18n from '../renderer/lib/i18n'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'zh', label: '简体中文' },
] as const

const SUPPORTED = LANGUAGES.map(l => l.value)
const detectedLang = SUPPORTED.find(v => v === navigator.language.split('-')[0]) ?? 'en'

interface ProfileData {
  name: string
  title: string
  location: string
  website: string
  bio: string
}

export function OnboardingApp() {
  const { t } = useTranslation()
  const [step, setStep] = useState<'welcome' | 'personal' | 'professional' | 'appearance'>('welcome')
  const [data, setData] = useState<ProfileData>({ name: '', title: '', location: '', website: '', bio: '' })
  const [colorMode, setColorMode] = useState<'light' | 'dark' | 'system'>('system')
  const [language, setLanguage] = useState(detectedLang)
  const [uiFont, setUiFont] = useState<'inter' | 'system' | 'lora' | 'mono'>('lora')

  const set = (key: keyof ProfileData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData(prev => ({ ...prev, [key]: e.target.value }))

  const isMounted = React.useRef(false)

  useEffect(() => { document.documentElement.setAttribute('data-font', uiFont) }, [uiFont])

  const applyTheme = React.useCallback((mode: 'light' | 'dark' | 'system', animate: boolean) => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const isDark = mode === 'dark' || (mode === 'system' && systemDark)
    if (!animate) {
      document.documentElement.classList.toggle('dark', isDark)
      return
    }
    const style = document.createElement('style')
    style.textContent = '*, *::before, *::after { transition: background-color 0.4s ease, border-color 0.4s ease !important; }'
    document.head.appendChild(style)
    document.documentElement.classList.toggle('dark', isDark)
    setTimeout(() => document.head.removeChild(style), 600)
  }, [])

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      applyTheme(colorMode, false)
    }
    if (colorMode === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = () => applyTheme('system', true)
      mq.addEventListener('change', handler)
      return () => mq.removeEventListener('change', handler)
    }
  }, [colorMode, applyTheme])

  const complete = async () => {
    await store.set('profile.name', data.name)
    if (data.title) await store.set('profile.title', data.title)
    if (data.location) await store.set('profile.location', data.location)
    if (data.website) await store.set('profile.website', data.website)
    if (data.bio) await store.set('profile.bio', data.bio)
    await store.set('settings.colorMode', colorMode)
    await store.set('settings.language', language)
    await store.set('settings.uiFont', uiFont)
    getElectron()?.send('onboarding-complete')
  }

  if (step === 'welcome') {
    return (
      <div className="h-screen flex flex-col bg-background select-none">
        <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="h-8 flex-shrink-0" />
        <div className="absolute top-8 right-4" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <Select value={language} onValueChange={v => { setLanguage(v); i18n.changeLanguage(v) }}>
            <SelectTrigger className="h-7 text-xs border-none shadow-none bg-transparent text-muted-foreground hover:text-foreground gap-1 px-2 focus:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {LANGUAGES.map(l => (
                <SelectItem key={l.value} value={l.value} className="text-xs">{l.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-16">
          <div className="flex flex-col items-center text-center max-w-sm gap-6">
            <img src="./icon.png" alt="ResumeCraft" draggable={false} className="size-16 rounded-2xl shadow-md" />
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold">{t('onboardingWelcomeTitle')}</h1>
              <p className="text-muted-foreground text-sm">{t('onboardingWelcomeDesc')}</p>
            </div>
            <Button className="gap-2 px-8 text-base" onClick={() => setStep('personal')}>
              {t('getStarted')} <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
        <div className="flex flex-col items-center gap-1 pb-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Vultrx Limited. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <button className="hover:underline" onClick={() => window.open('https://www.vultrx.com/en/privacy', '_blank')}>Privacy Policy</button>
            <span>·</span>
            <button className="hover:underline" onClick={() => window.open('https://www.vultrx.com/en/legal', '_blank')}>Terms of Use</button>
            <span>·</span>
            <button className="hover:underline" onClick={() => window.open('https://www.vultrx.com/en/resumecraft', '_blank')}>Help</button>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'personal') {
    return (
      <div className="h-screen flex flex-col bg-background select-none">
        <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="h-8 flex-shrink-0" />
        <div className="flex-1 flex flex-col items-center justify-start pt-14 px-6">
          <div className="w-full max-w-sm space-y-6 step-enter">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <User className="size-3" /> {t('step1of3')}
              </div>
              <h2 className="text-xl font-semibold">{data.name.trim().length >= 2 ? `Hello, ${data.name.trim()}!` : t('whoAreYou')}</h2>
            </div>
            <div className="space-y-5">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-sm">{t('fullName')}</Label>
                <Input id="name" placeholder="Jane Doe" value={data.name} onChange={set('name')} autoFocus />
              </div>
              <div className="space-y-1">
                <Label htmlFor="location" className="text-sm">{t('location')} <span className="text-muted-foreground">{t('optional')}</span></Label>
                <Input id="location" placeholder={t('locationPlaceholder')} value={data.location} onChange={set('location')} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="website" className="text-sm">{t('website')} <span className="text-muted-foreground">{t('optional')}</span></Label>
                <Input id="website" placeholder={t('websitePlaceholder')} value={data.website} onChange={set('website')} />
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-center px-6 pb-8"><div className="w-full max-w-sm flex justify-between items-center">
          <Button variant="outline" className="btn-press" onClick={() => setStep('welcome')}>{t('back')}</Button>
          <div className="flex gap-1">
            <div className="size-1 rounded-full bg-accent" />
            <div className="size-1 rounded-full bg-foreground/20" />
            <div className="size-1 rounded-full bg-foreground/20" />
          </div>
          <Button className="gap-2 btn-press" onClick={() => setStep('professional')} disabled={!data.name.trim()}>
            {t('continue')} <ArrowRight className="size-3" />
          </Button>
        </div></div>
      </div>
    )
  }

  if (step === 'professional') {
    return (
      <div className="h-screen flex flex-col bg-background select-none">
        <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="h-8 flex-shrink-0" />
        <div className="flex-1 flex flex-col items-center justify-start pt-14 px-6">
          <div className="w-full max-w-sm space-y-6 step-enter">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Briefcase className="size-3" /> {t('step2of3')}
              </div>
              <h2 className="text-xl font-semibold">{t('yourProfessionalSide')}</h2>
            </div>
            <div className="space-y-5">
              <div className="space-y-1">
                <Label htmlFor="title" className="text-sm">{t('jobTitle')} <span className="text-muted-foreground">{t('optional')}</span></Label>
                <Input id="title" placeholder={t('jobTitlePlaceholder')} value={data.title} onChange={set('title')} autoFocus />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bio" className="text-sm">{t('shortBio')} <span className="text-muted-foreground">{t('optional')}</span></Label>
                <Textarea
                  id="bio"
                  placeholder={t('shortBioPlaceholder')}
                  value={data.bio}
                  onChange={set('bio')}
                  rows={5}
                  className="resize-none min-h-[160px]"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-center px-6 pb-8"><div className="w-full max-w-sm flex justify-between items-center">
          <Button variant="outline" className="btn-press" onClick={() => setStep('personal')}>{t('back')}</Button>
          <div className="flex gap-1">
            <div className="size-1 rounded-full bg-foreground/20" />
            <div className="size-1 rounded-full bg-accent" />
            <div className="size-1 rounded-full bg-foreground/20" />
          </div>
          <Button className="gap-2 btn-press" onClick={() => setStep('appearance')}>
            {t('continue')} <ArrowRight className="size-3" />
          </Button>
        </div></div>
      </div>
    )
  }

  if (step === 'appearance') {
    return (
      <div className="h-screen flex flex-col bg-background select-none">
        <div style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} className="h-8 flex-shrink-0" />
        <div className="flex-1 flex flex-col items-center justify-start pt-14 px-6">
          <div className="w-full max-w-sm space-y-6 step-enter">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Palette className="size-3" /> {t('step3of3')}
              </div>
              <h2 className="text-xl font-semibold">{t('chooseYourTheme')}</h2>
            </div>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label className="text-sm">{t('font')}</Label>
                <div className="grid grid-cols-4 gap-2">
                  {([['lora', 'Lora'], ['inter', 'Inter'], ['system', 'System'], ['mono', 'Mono']] as const).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => setUiFont(val)}
                      className={`p-2 rounded-lg border-2 transition-colors text-xs font-medium ${uiFont === val ? 'border-accent bg-accent/10' : 'border-foreground/20 hover:border-foreground/40'}`}
                    >{label}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => { applyTheme('light', true); setColorMode('light') }}
                  className={`p-3 rounded-lg border-2 transition-colors ${colorMode === 'light' ? 'border-accent bg-accent/10' : 'border-foreground/20 hover:border-foreground/40'}`}
                >
                  <Sun className="size-5 mx-auto mb-2 text-muted-foreground" />
                  <div className="text-xs font-medium">{t('modeLight')}</div>
                </button>
                <button
                  onClick={() => { applyTheme('dark', true); setColorMode('dark') }}
                  className={`p-3 rounded-lg border-2 transition-colors ${colorMode === 'dark' ? 'border-accent bg-accent/10' : 'border-foreground/20 hover:border-foreground/40'}`}
                >
                  <Moon className="size-5 mx-auto mb-2 text-muted-foreground" />
                  <div className="text-xs font-medium">{t('modeDark')}</div>
                </button>
                <button
                  onClick={() => { applyTheme('system', true); setColorMode('system') }}
                  className={`p-3 rounded-lg border-2 transition-colors ${colorMode === 'system' ? 'border-accent bg-accent/10' : 'border-foreground/20 hover:border-foreground/40'}`}
                >
                  <Monitor className="size-5 mx-auto mb-2 text-muted-foreground" />
                  <div className="text-xs font-medium">{t('modeSystem')}</div>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-center px-6 pb-8"><div className="w-full max-w-sm flex justify-between items-center">
          <Button variant="outline" className="btn-press" onClick={() => setStep('professional')}>{t('back')}</Button>
          <div className="flex gap-1">
            <div className="size-1 rounded-full bg-foreground/20" />
            <div className="size-1 rounded-full bg-foreground/20" />
            <div className="size-1 rounded-full bg-accent" />
          </div>
          <Button className="gap-2 btn-press" onClick={complete}>
            {t('finishSetup')} <CircleCheck className="size-3" />
          </Button>
        </div></div>
      </div>
    )
  }

  return null
}
