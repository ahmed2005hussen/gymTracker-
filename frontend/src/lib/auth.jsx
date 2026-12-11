import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, onUnauthorized, session } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(session.token ? session.username : null)

  useEffect(() => onUnauthorized(() => setUser(null)), [])

  const login = useCallback(async (username, password) => {
    const res = await api('/auth/login', { method: 'POST', body: { username, password } })
    session.save(res)
    setUser(res.username)
  }, [])

  const register = useCallback(async (username, password) => {
    const res = await api('/auth/register', { method: 'POST', body: { username, password } })
    session.save(res)
    setUser(res.username)
  }, [])

  const logout = useCallback(() => {
    session.clear()
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
