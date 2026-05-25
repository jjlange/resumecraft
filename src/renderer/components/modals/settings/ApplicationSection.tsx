import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import localforage from 'localforage'
import { Button } from '../../ui/button'
import { Separator } from '../../ui/separator'
import type { AppInfo } from '../../../electron-api'
import { getElectron } from '../../../electron-api'

const FALLBACK_APP: AppInfo = {
  name: 'ResumeCraft',
  version: '0.0.1',
  electronVersion: '—',
  chromeVersion: '—',
  nodeVersion: '—',
  platform: typeof navigator !== 'undefined' ? navigator.platform : '—',
  isPackaged: false,
}

function formatPlatform(p: string) {
  if (p === 'darwin') return 'macOS'
  if (p === 'win32') return 'Windows'
  if (p === 'linux') return 'Linux'
  return p
}

export function ApplicationSection() {
  const { t } = useTranslation()
  const [info, setInfo] = useState<AppInfo>(FALLBACK_APP)
  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const api = getElectron()?.getAppInfo
        if (api) {
          const data = await api()
          if (!cancelled) setInfo(data)
        } else {
          if (!cancelled) setInfo(FALLBACK_APP)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const onCheckUpdates = useCallback(async () => {
    setChecking(true)
    try {
      const check = getElectron()?.checkForUpdates
      if (check) {
        const result = await check()
        if (result.updateAvailable && result.latestVersion) {
          toast.success(t('appUpdateAvailable'), { description: t('appUpdateAvailableDesc', { version: result.latestVersion }) })
        } else {
          toast.message(result.message ?? t('appLatestVersion'), { description: t('appLatestVersionDesc', { version: info.version }) })
        }
      } else {
        toast.message(t('appLatestVersion'), { description: t('appLatestVersionBrowser', { version: info.version }) })
      }
    } catch {
      toast.error(t('appUpdateError'))
    } finally {
      setChecking(false)
    }
  }, [info.version, t])

  const [resetting, setResetting] = useState(false)

  const onResetData = useCallback(async () => {
    setResetting(true)
    try {
      await localforage.clear()
      toast.success(t('appDataReset'), { description: t('appDataResetDesc') })
      setTimeout(() => {
        const api = getElectron()
        if (api?.resetToOnboarding) { api.resetToOnboarding() } else { window.location.reload() }
      }, 800)
    } catch {
      toast.error(t('appDataResetError'))
      setResetting(false)
    }
  }, [t])

  const rows = [
    { label: t('appVersion'), value: info.version },
    { label: t('appPlatform'), value: formatPlatform(info.platform) },
  ]

  return (
    <div className="pt-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{info.name}</h2>
        <p className="text-sm text-muted-foreground mt-1">{t('appCurrentVersion', { version: info.version })}</p>
        <div className="flex items-center gap-2 mt-4">
          <Button size="sm" className="bg-accent hover:bg-accent/90 text-white rounded-xl px-4 gap-2" disabled={checking} onClick={() => void onCheckUpdates()}>
            {checking ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
            {t('appCheckUpdate')}
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl px-4" onClick={() => window.open('https://vultrx.com/resumecraft/changelog', '_blank')}>
            {t('appChangelog')}
          </Button>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('appAbout')}</h3>
        <div className="bg-foreground/5 rounded-xl overflow-hidden">
          {rows.map((row, i) => (
            <React.Fragment key={row.label}>
              {i > 0 && <Separator className="mx-4 w-auto" />}
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="text-sm text-muted-foreground">{row.label}</span>
                <span className="text-sm font-mono text-right truncate max-w-[60%]">
                  {loading ? '…' : row.value}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('appData')}</h3>
        <div className="bg-foreground/5 rounded-xl px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">{t('appResetData')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('appResetDataDesc')}</p>
          </div>
          <Button size="sm" className="rounded-xl px-4 shrink-0 bg-red-600 hover:bg-red-700 text-white" disabled={resetting} onClick={() => void onResetData()}>
            {resetting ? <Loader2 className="size-3.5 animate-spin" /> : t('appResetData')}
          </Button>
        </div>
      </div>
    </div>
  )
}
