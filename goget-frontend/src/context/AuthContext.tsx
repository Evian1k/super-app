import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { setAuthToken } from '../api/client'
import { handleLogin, handleRegister, handleMe, handleLogout } from '../api/actions'

type User = { id: string; name: string; email: string }

type AuthContextValue = {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('goget_token'))
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    setAuthToken(token)
    if (token) localStorage.setItem('goget_token', token)
    else localStorage.removeItem('goget_token')
  }, [token])

  useEffect(() => {
    async function load() {
      if (!token) { setUser(null); return }
      try {
        const res = await handleMe()
        setUser(res.user)
      } catch {
        setToken(null)
      }
    }
    load()
  }, [token])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    async login(email, password) {
      const res = await handleLogin({ email, password })
      setToken(res.token)
      setUser(res.user)
    },
    async register(name, email, password) {
      const res = await handleRegister({ name, email, password })
      setToken(res.token)
      setUser(res.user)
    },
    async logout() {
      try { await handleLogout() } catch {}
      setToken(null)
      setUser(null)
    }
  }), [user, token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}