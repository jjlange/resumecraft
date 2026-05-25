import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Sparkles, MapPin, Link, User, Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ProfileData {
  name: string
  title: string
  location: string
  website: string
  bio: string
}

interface Props {
  onComplete: (data: ProfileData) => void
}

export function OnboardingFlow({ onComplete }: Props) {
  const { t } = useTranslation()
  const [step, setStep] = useState<'welcome' | 'personal' | 'professional'>('welcome')
  const [data, setData] = useState<ProfileData>({ name: '', title: '', location: '', website: '', bio: '' })
  const [animating, setAnimating] = useState(false)

  const advance = (next: typeof step) => {
    setAnimating(true)
    setTimeout(() => { setStep(next); setAnimating(false) }, 300)
  }

  const set = (key: keyof ProfileData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData(prev => ({ ...prev, [key]: e.target.value }))

  const containerClass = `transition-all duration-300 ${animating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`

  if (step === 'welcome') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background px-8">
        <div className={`flex flex-col items-center text-center max-w-md gap-6 ${containerClass}`}>
          <img src="/icon.png" alt="ResumeCraft" className="size-20 rounded-[22px] shadow-lg" />
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">{t('onboardingWelcomeTitle')}</h1>
            <p className="text-muted-foreground text-base leading-relaxed">{t('onboardingWelcomeDesc')}</p>
          </div>
          <Button size="lg" className="gap-2 px-8 rounded-xl" onClick={() => advance('personal')}>
            {t('getStarted')} <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'personal') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background px-8">
        <div className={`flex flex-col w-full max-w-md gap-6 ${containerClass}`}>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <User className="size-3.5" /> {t('step1of2')}
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">{t('whoAreYou')}</h2>
            <p className="text-muted-foreground text-sm">{t('whoAreYouDesc')}</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ob-name">{t('fullName')}</Label>
              <Input id="ob-name" placeholder="Jane Doe" value={data.name} onChange={set('name')} autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-location">{t('location')} <span className="text-muted-foreground font-normal">{t('optional')}</span></Label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                <Input id="ob-location" placeholder={t('locationPlaceholder')} value={data.location} onChange={set('location')} className="pl-8" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-website">{t('website')} <span className="text-muted-foreground font-normal">{t('optional')}</span></Label>
              <div className="relative">
                <Link className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                <Input id="ob-website" placeholder={t('websitePlaceholder')} value={data.website} onChange={set('website')} className="pl-8" />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <div className="flex gap-1.5">
              <div className="size-1.5 rounded-full bg-accent" />
              <div className="size-1.5 rounded-full bg-foreground/20" />
            </div>
            <Button className="gap-2 rounded-xl" onClick={() => advance('professional')} disabled={!data.name.trim()}>
              {t('continue')} <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-background px-8">
      <div className={`flex flex-col w-full max-w-md gap-6 ${containerClass}`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <Briefcase className="size-3.5" /> {t('step2of2')}
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">{t('yourProfessionalSide')}</h2>
          <p className="text-muted-foreground text-sm">{t('yourProfessionalSideDesc')}</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ob-title">{t('jobTitle')} <span className="text-muted-foreground font-normal">{t('optional')}</span></Label>
            <Input id="ob-title" placeholder={t('jobTitlePlaceholder')} value={data.title} onChange={set('title')} autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ob-bio">{t('shortBio')} <span className="text-muted-foreground font-normal">{t('optional')}</span></Label>
            <Textarea
              id="ob-bio"
              placeholder={t('shortBioPlaceholder')}
              value={data.bio}
              onChange={set('bio')}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-1.5">
            <div className="size-1.5 rounded-full bg-foreground/20" />
            <div className="size-1.5 rounded-full bg-accent" />
          </div>
          <Button className="gap-2 rounded-xl" onClick={() => onComplete(data)}>
            {t('finishSetup')} <Sparkles className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
