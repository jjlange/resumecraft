import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ExternalLink, LogOut, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback } from '../../ui/avatar'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { Separator } from '../../ui/separator'
import { signIn, signOut, type Session } from '../../../lib/auth'

interface Props {
  session: Session | null
  setSession: (s: Session | null) => void
}

export function MyAccountSection({ session, setSession }: Props) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const s = await signIn(email, password)
      setSession(s)
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSignOut() {
    try { await signOut() } catch {}
    setSession(null)
  }

  const user = session?.user
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?'

  return (
    <div className="pt-4 space-y-5">
      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('authProfile')}</h3>
        <div className="bg-background rounded-xl overflow-hidden">
          {user ? (
            <>
              <div className="flex items-center gap-4 px-4 py-4">
                <Avatar className="size-12 rounded-xl">
                  <AvatarFallback className="rounded-xl text-sm font-medium">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{user.name ?? 'User'}</div>
                  <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                </div>
              </div>
              <Separator className="mx-4 w-auto" />
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3">
                <Button variant="outline" size="sm" className="w-full sm:w-auto" asChild>
                  <a href="https://vultrx.com/account" target="_blank" rel="noreferrer">
                    <ExternalLink className="size-3.5" />
                    {t('authManageAccount')}
                  </a>
                </Button>
                <Button variant="ghost" size="sm" className="w-full sm:w-auto" onClick={handleSignOut}>
                  <LogOut className="size-3.5" />
                  {t('authSignOut')}
                </Button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSignIn} className="px-4 py-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email" className="text-xs">{t('authEmail')}</Label>
                <Input id="auth-email" type="email" autoComplete="email" placeholder={t('authEmailPlaceholder')} value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-password" className="text-xs">{t('authPassword')}</Label>
                <Input id="auth-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <Button type="submit" size="sm" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="size-3.5 animate-spin" />}
                {t('authSignIn')}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                {t('authNoAccount')}{' '}
                <a href="https://vultrx.com/register" target="_blank" rel="noreferrer" className="underline hover:text-foreground">
                  {t('authCreateOne')}
                </a>
              </p>
            </form>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2.5">{t('authWorkspace')}</h3>
        <div className="bg-background rounded-xl px-4 py-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {user ? t('authWorkspaceSignedIn') : t('authWorkspaceSignedOut')}
          </p>
        </div>
      </div>
    </div>
  )
}
