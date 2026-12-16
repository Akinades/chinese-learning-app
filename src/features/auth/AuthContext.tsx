import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getToken, setToken, type AuthUser } from '../../lib/api'

type AuthState = {
  signedIn: boolean
  isAdmin: boolean
  user: AuthUser | null
  signIn: (token: string, user: AuthUser) => void
  signOut: () => void
  updateUser: (u: AuthUser) => void
}
const AuthContext = createContext<AuthState>({ signedIn: false, isAdmin: false, user: null, signIn: () => {}, signOut: () => {}, updateUser: () => {} })

const USER_KEY = 'user'
const storedUser = (): AuthUser | null => {
  try { return getToken() ? JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') : null } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(() => !!getToken())
  const [user, setUser] = useState<AuthUser | null>(storedUser)

  useEffect(() => {
    const onExpired = () => { localStorage.removeItem(USER_KEY); setUser(null); setSignedIn(false) }
    window.addEventListener('auth-expired', onExpired)
    return () => window.removeEventListener('auth-expired', onExpired)
  }, [])

  const value: AuthState = {
    signedIn,
    user,
    isAdmin: user?.role === 'admin',
    signIn: (t, u) => { setToken(t); localStorage.setItem(USER_KEY, JSON.stringify(u)); setUser(u); setSignedIn(true) },
    updateUser: (u) => { localStorage.setItem(USER_KEY, JSON.stringify(u)); setUser(u) },
    signOut: () => { void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {}); setToken(null); localStorage.removeItem(USER_KEY); setUser(null); setSignedIn(false) },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
