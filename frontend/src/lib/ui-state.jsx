import { createContext, useCallback, useContext, useEffect, useState } from 'react'

/* ---------- toasts ---------- */
const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((text, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>)}
      </div>
    </ToastContext.Provider>
  )
}
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext)

/* ---------- theme ---------- */
const THEME_KEY = 'hadidy.theme'
function initialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved
  } catch { /* storage blocked */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}

/* ---------- today's session ticks (saved per day, per date, in this browser) ---------- */
const today = () => new Date().toISOString().slice(0, 10)

// eslint-disable-next-line react-refresh/only-export-components
export function useSession(dayId) {
  const key = `hadidy.session.${dayId}.${today()}`
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || {} } catch { return {} }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(done)) } catch { /* ignore */ }
  }, [key, done])
  const toggle = (exerciseId, setIndex) =>
    setDone((d) => {
      const current = d[exerciseId] || 0
      return { ...d, [exerciseId]: current === setIndex + 1 ? setIndex : setIndex + 1 }
    })
  const reset = () => setDone({})
  return { done, toggle, reset }
}
