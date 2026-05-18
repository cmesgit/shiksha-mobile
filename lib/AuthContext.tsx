import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { getMe, logout as logoutApi, User } from './auth'

interface AuthContextType {
  user: User | null
  loading: boolean
  setUser: (user: User | null) => void
  logout: () => Promise<void>
  isStudent: boolean
  isTeacher: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function logout() {
    try { await logoutApi() } catch {}
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      setUser,
      logout,
      isStudent: user?.roles.includes('STUDENT') ?? false,
      isTeacher: user?.roles.includes('TEACHER') ?? false,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}