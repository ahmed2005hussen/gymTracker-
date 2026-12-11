import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { ErrorNote } from '../components/ui'

export default function Login() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await (mode === 'login' ? login : register)(username.trim(), password)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const isLogin = mode === 'login'
  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true">
        <svg viewBox="0 0 400 400">
          <circle cx="200" cy="200" r="190" fill="var(--red)" />
          <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="3" />
          <circle cx="200" cy="200" r="118" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
          <circle cx="200" cy="200" r="34" fill="var(--steel)" />
          <circle cx="200" cy="200" r="25" fill="var(--chalk)" />
          <text x="200" y="102" textAnchor="middle" className="plate-text">20 KG</text>
        </svg>
        <p className="auth-tag">Plans, meals, supplements and your membership, in one log.</p>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <div className="brand dark">
          <img src="/favicon.svg" alt="" width="40" height="40" />
          <span>Hadidy</span>
        </div>
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{isLogin ? 'Log in to see today’s plan.' : 'Pick a username and a password of at least 8 characters.'}</p>

        <label>
          <span>Username</span>
          <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} />
        </label>
        <label>
          <span>Password</span>
          <input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password} onChange={(e) => setPassword(e.target.value)} required minLength={isLogin ? 1 : 8} />
        </label>

        <ErrorNote error={error} />
        <button className="btn primary block" disabled={busy}>
          {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>
        <p className="switch">
          {isLogin ? 'New here?' : 'Already have an account?'}{' '}
          <button type="button" className="btn-link" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(null) }}>
            {isLogin ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </form>
    </div>
  )
}
