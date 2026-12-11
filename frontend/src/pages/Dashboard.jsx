import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useSession } from '../lib/ui-state'
import { Barbell, BmiScale, MembershipRing, PLATE, PlateDot } from '../components/Plate'
import { ErrorNote, Loading } from '../components/ui'
import { bmiLabel, daysLeft, longDate, membershipProgress, minutes, money } from '../lib/format'

/** Picks today's training day by rotating through the first plan that has days. */
async function loadToday(workouts) {
  const plan = workouts.find((w) => w.daysCount > 0)
  if (!plan) return null
  const days = await api(`/workout-plans/${plan.id}/days`)
  if (!days.length) return null
  const day = days[new Date().getDay() % days.length]
  const exercises = await api(`/workout-plans/${plan.id}/days/${day.id}/exercises`)
  return { plan, day, exercises, position: days.indexOf(day) + 1, total: days.length }
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    (async () => {
      const [profile, workouts, diets, supplements] = await Promise.all([
        api('/users/me/profile'), api('/workout-plan'), api('/diet-plans'), api('/supplements'),
      ])
      const today = await loadToday(workouts).catch(() => null)
      setData({ profile, workouts, diets, supplements, today })
    })().catch(setError)
  }, [])

  if (error) return <ErrorNote error={error} />
  if (!data) return <Loading rows={4} />

  const { profile, workouts, diets, supplements, today } = data
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const name = profile.fullName?.split(' ')[0] || user
  const totalDays = workouts.reduce((s, w) => s + (w.daysCount || 0), 0)

  return (
    <div className="dash">
      <section className="hero">
        <div className="hero-text">
          <p className="hero-date">{longDate()}</p>
          <h1>{greeting}, {name}.</h1>
          <p className="hero-goal">{profile.goal ? profile.goal : <Link to="/profile">Set a goal on your profile</Link>}</p>
        </div>
        <Barbell plates={{ workouts: workouts.length, diet: diets.length, supplements: supplements.length }} />
        <ul className="legend">
          <li><PlateDot color={PLATE.workouts} /><b>{workouts.length}</b> workout {workouts.length === 1 ? 'plan' : 'plans'}, {totalDays} training days</li>
          <li><PlateDot color={PLATE.diet} /><b>{diets.length}</b> diet {diets.length === 1 ? 'plan' : 'plans'}</li>
          <li><PlateDot color={PLATE.supplements} /><b>{supplements.length}</b> supplements</li>
        </ul>
      </section>

      <div className="dash-grid">
        <TodayCard today={today} />
        <div className="dash-side">
          <Membership profile={profile} />
          <Body profile={profile} />
        </div>
      </div>

      <section className="recent">
        <RecentList title="Workout plans" to="/workouts" color={PLATE.workouts} empty="Create a workout plan"
          items={workouts.map((w) => ({ id: w.id, to: `/workouts/${w.id}`, name: w.name, meta: `${w.daysCount} days` }))} />
        <RecentList title="Diet plans" to="/diet" color={PLATE.diet} empty="Create a diet plan"
          items={diets.map((d) => ({ id: d.id, to: `/diet/${d.id}`, name: d.title, meta: `${d.mealsCount} meals` }))} />
        <RecentList title="Supplements" to="/supplements" color={PLATE.supplements} empty="Add a supplement"
          items={supplements.map((s) => ({ id: s.id, to: '/supplements', name: s.name, meta: money(s.price) }))} />
      </section>
    </div>
  )
}

function TodayCard({ today }) {
  const session = useSession(today?.day.id ?? 'none')
  if (!today) {
    return (
      <section className="card today empty-today">
        <h2>Today’s session</h2>
        <p className="muted">Add a workout plan with training days and today’s session will show up here.</p>
        <Link className="btn primary" to="/workouts">Plan your training</Link>
      </section>
    )
  }
  const { plan, day, exercises, position, total } = today
  const sets = exercises.reduce((s, e) => s + (e.sets || 0), 0)
  const doneSets = exercises.reduce((s, e) => s + Math.min(session.done[e.id] || 0, e.sets || 0), 0)
  const pct = sets ? doneSets / sets : 0
  return (
    <section className="card today">
      <div className="today-head">
        <div>
          <p className="muted">Today’s session, day {position} of {total} in {plan.name}</p>
          <h2>{day.name}</h2>
        </div>
        {day.expectedTime > 0 && <span className="pill">{minutes(day.expectedTime)}</span>}
      </div>
      <div className="progress" aria-label={`${doneSets} of ${sets} sets done`}>
        <span style={{ width: `${pct * 100}%` }} />
      </div>
      <p className="muted small">{sets ? `${doneSets} of ${sets} sets done` : 'No exercises yet'}</p>
      {exercises.length > 0 && (
        <ol className="today-list">
          {exercises.slice(0, 6).map((e) => {
            const finished = (session.done[e.id] || 0) >= (e.sets || 0) && e.sets > 0
            return (
              <li key={e.id} className={finished ? 'finished' : ''}>
                <span>{e.name}</span>
                <span className="sets-mini">{e.sets} × {e.repeat}</span>
              </li>
            )
          })}
        </ol>
      )}
      <Link className="btn primary" to={`/workouts/${plan.id}/days/${day.id}`}>
        {doneSets > 0 ? 'Continue session' : exercises.length ? 'Start session' : 'Add exercises'}
      </Link>
    </section>
  )
}

function Membership({ profile }) {
  const left = daysLeft(profile.endSubscribe)
  const progress = membershipProgress(profile.startSubscribe, profile.endSubscribe)
  return (
    <section className="card stat-card">
      <MembershipRing progress={progress} left={left} />
      <div>
        <h2>Membership</h2>
        {left === null ? (
          <p className="muted"><Link to="/profile">Add your membership dates</Link></p>
        ) : (
          <>
            <p className="big-num">{left < 0 ? 'Expired' : left}</p>
            <p className="muted">{left < 0 ? `Ended ${-left} days ago` : `${left === 1 ? 'day' : 'days'} left`}
              {profile.gymPrice ? `, renews at ${money(profile.gymPrice)}` : ''}</p>
          </>
        )}
      </div>
    </section>
  )
}

function Body({ profile }) {
  return (
    <section className="card body-card">
      <div className="body-head">
        <h2>Body</h2>
        {profile.weight > 0 && <span className="muted">{profile.weight} kg, {profile.height} cm</span>}
      </div>
      {profile.bmi ? (
        <>
          <p><span className="big-num">{profile.bmi.toFixed(1)}</span> <span className="muted">BMI, {bmiLabel(profile.bmi).toLowerCase()}</span></p>
          <BmiScale bmi={profile.bmi} />
        </>
      ) : <p className="muted">Add your height and weight on <Link to="/profile">your profile</Link> to see your BMI.</p>}
    </section>
  )
}

function RecentList({ title, to, color, items, empty }) {
  return (
    <div className="recent-col">
      <div className="recent-head">
        <h2>{title}</h2>
        <Link to={to} className="see-all">See all</Link>
      </div>
      {items.length === 0 ? <p className="muted card pad"><Link to={to}>{empty}</Link></p> : (
        <ul className="card">
          {items.slice(0, 4).map((i) => (
            <li key={i.id}>
              <Link to={i.to}><PlateDot color={color} size={10} />{i.name}</Link>
              <span className="muted">{i.meta}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
