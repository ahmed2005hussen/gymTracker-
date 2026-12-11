import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export function PageHeader({ title, subtitle, crumbs = [], children, accent }) {
  return (
    <header className="page-head" style={accent ? { '--accent': accent } : undefined}>
      <div>
        {crumbs.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c) => (
              <span key={c.to}><Link to={c.to}>{c.label}</Link> /</span>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      <div className="page-actions">{children}</div>
    </header>
  )
}

export function Empty({ title, text, action, accent }) {
  return (
    <div className="empty" style={accent ? { '--accent': accent } : undefined}>
      <svg className="empty-plate" viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray="6 7" />
        <circle cx="40" cy="40" r="9" fill="var(--accent)" />
      </svg>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  )
}

export function ErrorNote({ error }) {
  if (!error) return null
  return <p className="error-note" role="alert">{error.message}</p>
}

export function Loading({ rows = 3 }) {
  return (
    <div className="skeletons" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" />)}
    </div>
  )
}

/** Generic form dialog built from a field list. */
export function FormModal({ title, fields, initial = {}, submitLabel, onSubmit, onClose }) {
  const ref = useRef(null)
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])))
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // no cleanup: closing here would fire onClose (and unmount) under StrictMode
    if (!ref.current.open) ref.current.showModal()
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const out = {}
      for (const f of fields) {
        const v = values[f.name]
        out[f.name] = f.type === 'number' ? (v === '' ? '' : Number(v)) : v
      }
      await onSubmit(out)
      onClose()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog ref={ref} className="modal" onClose={onClose} onCancel={onClose}>
      <form onSubmit={submit}>
        <h2>{title}</h2>
        <div className="form-grid">
          {fields.map((f) => (
            <label key={f.name} className={f.wide || f.type === 'textarea' ? 'wide' : ''}>
              <span>{f.label}{f.required && <em aria-hidden="true"> *</em>}</span>
              {f.type === 'textarea' ? (
                <textarea rows="3" value={values[f.name]} placeholder={f.placeholder}
                  onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
              ) : (
                <input type={f.type || 'text'} value={values[f.name]} required={f.required}
                  min={f.type === 'number' ? 0 : undefined} step={f.step || (f.type === 'number' ? 'any' : undefined)}
                  placeholder={f.placeholder}
                  onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
              )}
            </label>
          ))}
        </div>
        <ErrorNote error={error} />
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
        </div>
      </form>
    </dialog>
  )
}

/** Two-step delete: first click arms, second click deletes. */
export function DeleteButton({ onDelete, label = 'Delete', onError }) {
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button type="button" className={`btn small ${armed ? 'danger' : 'ghost'}`} disabled={busy}
      onClick={async () => {
        if (!armed) return setArmed(true)
        setBusy(true)
        try { await onDelete() } catch (e) { onError ? onError(e) : alert(e.message) } finally { setBusy(false); setArmed(false) }
      }}>
      {armed ? 'Click again to delete' : label}
    </button>
  )
}

export function Thumb({ src, alt, color }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) {
    return <div className="thumb placeholder" style={{ '--c': color }} aria-hidden="true">{alt?.[0]?.toUpperCase()}</div>
  }
  return <img className="thumb" src={src} alt={alt} onError={() => setBroken(true)} />
}
