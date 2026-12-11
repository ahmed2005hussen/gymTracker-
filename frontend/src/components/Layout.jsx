import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/ui-state'
import { PLATE, PlateDot } from './Plate'

const NAV = [
  { to: '/', label: 'Overview', color: 'var(--bar)', end: true },
  { to: '/workouts', label: 'Workouts', color: PLATE.workouts },
  { to: '/diet', label: 'Diet', color: PLATE.diet },
  { to: '/supplements', label: 'Supplements', color: PLATE.supplements },
  { to: '/profile', label: 'Profile', color: PLATE.profile },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const [theme, toggleTheme] = useTheme()
  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <span>Hadidy</span>
        </div>
        <nav aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="rail-link" aria-label={n.label}>
              <PlateDot color={n.color} />
              <span className="rail-label">{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="rail-foot">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <span className={`switch-track ${theme}`}><span className="switch-knob" /></span>
            <span className="rail-label">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
          </button>
          <div className="rail-user">
            <span className="avatar" aria-hidden="true">{user?.[0]?.toUpperCase()}</span>
            <span className="rail-label">{user}</span>
          </div>
          <button className="btn-link rail-logout" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
