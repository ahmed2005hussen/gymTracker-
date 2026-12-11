import { useState } from 'react'
import { api, clean } from '../lib/api'
import { useOne } from '../lib/useResource'
import { ErrorNote, Loading, PageHeader, Thumb } from '../components/ui'
import { BmiScale, MembershipRing, PLATE } from '../components/Plate'
import { useToast } from '../lib/ui-state'
import { bmiLabel, daysLeft, membershipProgress, money } from '../lib/format'

const FIELDS = [
  { name: 'fullName', label: 'Full name', group: 'About you' },
  { name: 'gmail', label: 'Email', type: 'email', group: 'About you' },
  { name: 'profilePicture', label: 'Photo URL', type: 'url', group: 'About you', wide: true },
  { name: 'weight', label: 'Weight (kg)', type: 'number', group: 'Body and goal' },
  { name: 'height', label: 'Height (cm)', type: 'number', group: 'Body and goal' },
  { name: 'goal', label: 'Goal', wide: true, placeholder: 'Bench 100 kg by summer', group: 'Body and goal' },
  { name: 'startSubscribe', label: 'Start date', type: 'date', group: 'Membership' },
  { name: 'endSubscribe', label: 'End date', type: 'date', group: 'Membership' },
  { name: 'gymPrice', label: 'Price (EGP)', type: 'number', group: 'Membership' },
]
const GROUPS = ['About you', 'Body and goal', 'Membership']

function toForm(p) {
  return Object.fromEntries(FIELDS.map((f) => {
    let v = p?.[f.name] ?? ''
    if (f.type === 'number' && !v) v = ''
    return [f.name, v]
  }))
}

export default function Profile() {
  const { data: profile, error, setData } = useOne('/users/me/profile')
  if (error) return <ErrorNote error={error} />
  if (!profile) return <Loading />
  return (
    <section className="page" style={{ '--accent': PLATE.profile }}>
      <PageHeader title="Profile" subtitle="Your details, body stats and gym membership." accent={PLATE.profile} />
      <div className="profile">
        <ProfileCard p={profile} />
        <div className="profile-forms">
          <ProfileForm profile={profile} onSaved={setData} />
          <PasswordForm />
        </div>
      </div>
    </section>
  )
}

function ProfileCard({ p }) {
  const left = daysLeft(p.endSubscribe)
  return (
    <aside className="id-card">
      <Thumb src={p.profilePicture} alt={p.fullName || p.username} color={PLATE.profile} />
      <h2>{p.fullName || p.username}</h2>
      <p className="muted">@{p.username}</p>
      {p.bmi > 0 && <div className="id-bmi"><BmiScale bmi={p.bmi} /></div>}
      <div className="id-member">
        <MembershipRing progress={membershipProgress(p.startSubscribe, p.endSubscribe)} left={left} />
        <div><b>{left === null ? 'No dates' : left < 0 ? 'Expired' : left}</b><span>{left === null ? 'add membership dates' : left < 0 ? 'membership ended' : 'days of membership left'}</span></div>
      </div>
      <dl>
        <div><dt>Weight</dt><dd>{p.weight ? `${p.weight} kg` : '–'}</dd></div>
        <div><dt>Height</dt><dd>{p.height ? `${p.height} cm` : '–'}</dd></div>
        <div><dt>BMI</dt><dd>{p.bmi ? `${p.bmi.toFixed(1)} (${bmiLabel(p.bmi)})` : '–'}</dd></div>
        <div><dt>Price</dt><dd>{p.gymPrice ? money(p.gymPrice) : '–'}</dd></div>
      </dl>
    </aside>
  )
}

function ProfileForm({ profile, onSaved }) {
  const toast = useToast()
  const [values, setValues] = useState(() => toForm(profile))
    const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const body = clean(Object.fromEntries(Object.entries(values).map(([k, v]) => {
        const f = FIELDS.find((x) => x.name === k)
        return [k, f.type === 'number' && v !== '' ? Number(v) : v]
      })))
      const saved = await api('/users/me/profile', { method: 'PATCH', body })
      onSaved(saved)
      toast('Profile saved')
    } catch (err) { setError(err) } finally { setBusy(false) }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>Details</h2>
      {GROUPS.map((g) => (
      <fieldset key={g} className="form-group">
      <legend>{g}</legend>
      <div className="form-grid">
        {FIELDS.filter((f) => f.group === g).map((f) => (
          <label key={f.name} className={f.wide ? 'wide' : ''}>
            <span>{f.label}</span>
            <input type={f.type || 'text'} value={values[f.name]} placeholder={f.placeholder}
              min={f.type === 'number' ? 0 : undefined} step={f.type === 'number' ? 'any' : undefined}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
          </label>
        ))}
      </div>
      </fieldset>
      ))}
      <ErrorNote error={error} />
      <div className="form-foot">
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </div>
    </form>
  )
}

function PasswordForm() {
  const toast = useToast()
  const [oldPass, setOld] = useState('')
  const [newPass, setNew] = useState('')
    const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api('/users/me/password', { method: 'PATCH', body: { oldPass, newPass } })
      setOld(''); setNew('')
      toast('Password changed')
    } catch (err) { setError(err) }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>Change password</h2>
      <div className="form-grid">
        <label><span>Current password</span>
          <input type="password" autoComplete="current-password" value={oldPass} onChange={(e) => setOld(e.target.value)} required /></label>
        <label><span>New password</span>
          <input type="password" autoComplete="new-password" minLength={8} value={newPass} onChange={(e) => setNew(e.target.value)} required /></label>
      </div>
      <ErrorNote error={error} />
      <div className="form-foot">
        <button className="btn">Change password</button>
      </div>
    </form>
  )
}
