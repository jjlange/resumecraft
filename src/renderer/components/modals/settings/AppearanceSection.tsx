import React from 'react'
import { useTranslation } from 'react-i18next'
import { Monitor, Moon, Sun, RotateCcw } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { Separator } from '../../ui/separator'
import { Button } from '../../ui/button'
import { badgeVariants } from '../../ui/badge'
import { cn } from '../../../lib/utils'
import type { AppearanceProps } from './types'

const badgeSelectTrigger = cn(
  badgeVariants({ variant: 'secondary' }),
  'h-8 min-w-40 w-fit max-w-[min(100%,300px)] shrink-0 gap-2 px-3 pr-2 shadow-none hover:bg-foreground/10 data-[state=open]:bg-foreground/10 data-[state=open]:ring-1 data-[state=open]:ring-foreground/20 [&>svg]:size-3.5 [&>svg]:opacity-60'
)

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'zh', label: '简体中文' },
] as const

const REGIONS = [
  { value: 'us', label: 'United States' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'ca', label: 'Canada' },
  { value: 'au', label: 'Australia' },
  { value: 'nz', label: 'New Zealand' },
  { value: 'ie', label: 'Ireland' },
  { value: 'de', label: 'Germany' },
  { value: 'fr', label: 'France' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'be', label: 'Belgium' },
  { value: 'ch', label: 'Switzerland' },
  { value: 'at', label: 'Austria' },
  { value: 'se', label: 'Sweden' },
  { value: 'no', label: 'Norway' },
  { value: 'dk', label: 'Denmark' },
  { value: 'fi', label: 'Finland' },
  { value: 'es', label: 'Spain' },
  { value: 'it', label: 'Italy' },
  { value: 'pt', label: 'Portugal' },
  { value: 'pl', label: 'Poland' },
  { value: 'ru', label: 'Russia' },
  { value: 'cn', label: 'China' },
  { value: 'jp', label: 'Japan' },
  { value: 'kr', label: 'South Korea' },
  { value: 'in', label: 'India' },
  { value: 'sg', label: 'Singapore' },
  { value: 'hk', label: 'Hong Kong' },
  { value: 'tw', label: 'Taiwan' },
  { value: 'my', label: 'Malaysia' },
  { value: 'id', label: 'Indonesia' },
  { value: 'ph', label: 'Philippines' },
  { value: 'th', label: 'Thailand' },
  { value: 'vn', label: 'Vietnam' },
  { value: 'ae', label: 'UAE' },
  { value: 'sa', label: 'Saudi Arabia' },
  { value: 'il', label: 'Israel' },
  { value: 'tr', label: 'Turkey' },
  { value: 'za', label: 'South Africa' },
  { value: 'ng', label: 'Nigeria' },
  { value: 'eg', label: 'Egypt' },
  { value: 'ke', label: 'Kenya' },
  { value: 'br', label: 'Brazil' },
  { value: 'mx', label: 'Mexico' },
  { value: 'ar', label: 'Argentina' },
  { value: 'co', label: 'Colombia' },
  { value: 'cl', label: 'Chile' },
] as const

function RowShell({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 px-4 py-3.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

export function AppearanceSection({
  colorMode, setColorMode,
  selectedTheme, setSelectedTheme,
  themes, isDark,
  uiFont, setUiFont,
  language, setLanguage,
  region, setRegion,
  onReset,
}: AppearanceProps) {
  const { t } = useTranslation()

  const modeOptions = [
    ['system', t('modeSystem'), Monitor],
    ['light', t('modeLight'), Sun],
    ['dark', t('modeDark'), Moon],
  ] as const

  return (
    <div className="pt-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">{t('defaultTheme')}</h3>
        <div className="bg-background rounded-xl overflow-hidden ring-[0.5px] ring-foreground/10 shadow-thin">
          <RowShell label={t('mode')}>
            <div className="flex shrink-0 items-center gap-1">
              {modeOptions.map(([val, label, Icon]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setColorMode(val)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    colorMode === val
                      ? 'border border-foreground/10 bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-foreground/6 hover:text-foreground'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          </RowShell>
          <Separator />
          <RowShell label={t('colorTheme')}>
            <Select
              value={selectedTheme.name}
              onValueChange={(name) => {
                const t2 = themes.find(t => t.name === name)
                if (t2) setSelectedTheme(t2)
              }}
            >
              <SelectTrigger className={badgeSelectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-overlay">
                {themes.map(th => (
                  <SelectItem key={th.name} value={th.name}>
                    {th.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RowShell>
          <Separator />
          <RowShell label={t('font')}>
            <div className="flex shrink-0 items-center gap-1">
              {([['inter', 'Inter'], ['system', 'System'], ['lora', 'Lora'], ['mono', 'Mono']] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setUiFont(val)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    uiFont === val
                      ? 'border border-foreground/10 bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-foreground/6 hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </RowShell>
        </div>
        <div className="flex justify-end pt-2">
          <Button variant="ghost" size="sm" className="text-muted-foreground gap-1.5" onClick={onReset}>
            <RotateCcw className="size-3.5" />
            {t('resetToDefaults')}
          </Button>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">{t('languageRegion')}</h3>
        <div className="bg-background rounded-xl overflow-hidden ring-[0.5px] ring-foreground/10 shadow-thin">
          <RowShell label={t('language')}>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className={badgeSelectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-overlay">
                {LANGUAGES.map(l => (
                  <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RowShell>
          <Separator />
          <RowShell label={t('region')}>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className={badgeSelectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-overlay">
                {REGIONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RowShell>
        </div>
      </div>
    </div>
  )
}
