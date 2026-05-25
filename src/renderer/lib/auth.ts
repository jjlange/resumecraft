import { getElectron } from '../electron-api'

async function authFetch(path: string, method: string, body?: unknown) {
  const res = await getElectron().authFetch(path, method, body)
  const data = res.body ? JSON.parse(res.body) : null
  if (res.status >= 400) throw new Error(data?.error ?? data?.message ?? 'Request failed')
  return data
}

export interface Session {
  user?: { name?: string; email?: string; image?: string }
  [key: string]: unknown
}

export async function signIn(email: string, password: string): Promise<Session> {
  return authFetch('/api/auth/sign-in/email', 'POST', { email, password })
}

export async function signOut(): Promise<void> {
  await authFetch('/api/auth/sign-out', 'POST')
}

export async function getSession(): Promise<Session | null | undefined> {
  try {
    return await authFetch('/api/auth/get-session', 'GET')
  } catch {
    return undefined
  }
}
