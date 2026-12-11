import { Link, useParams } from 'react-router-dom'
import Collection from '../components/Collection'
import { DeleteButton, Thumb } from '../components/ui'
import { PLATE } from '../components/Plate'
import { useOne, useResource } from '../lib/useResource'
import { useSession } from '../lib/ui-state'
import { minutes } from '../lib/format'

const planFields = [
  { name: 'name', label: 'Plan name', required: true, placeholder: 'Push / Pull / Legs' },
  { name: 'picture', label: 'Image URL', type: 'url', placeholder: 'https://…' },
  { name: 'description', label: 'Description', type: 'textarea' },
]

const dayFields = [
  { name: 'name', label: 'Day name', required: true, placeholder: 'Chest & triceps' },
  { name: 'expectedTime', label: 'Expected time (min)', type: 'number' },
  { name: 'totalExercises', label: 'Planned exercises', type: 'number', step: 1 },
  { name: 'totalRepeat', label: 'Rounds', type: 'number', step: 1 },
  { name: 'image', label: 'Image URL', type: 'url', wide: true },
  { name: 'description', label: 'Notes', type: 'textarea' },
]

const exerciseFields = [
  { name: 'name', label: 'Exercise', required: true, placeholder: 'Bench press' },
  { name: 'sets', label: 'Sets', type: 'number', step: 1 },
  { name: 'repeat', label: 'Reps', type: 'number', step: 1 },
  { name: 'picture', label: 'Image URL', type: 'url' },
  { name: 'description', label: 'Cues', type: 'textarea', placeholder: 'Elbows at 45°, pause on the chest' },
]

const Actions = ({ edit, remove, open, openLabel }) => (
  <div className="row-actions">
    {open && <Link className="btn small solid" to={open}>{openLabel}</Link>}
    <button className="btn small ghost" onClick={edit}>Edit</button>
    <DeleteButton onDelete={remove} />
  </div>
)

/** Cover art: a bar loaded with one red plate per training day. */
function PlanCover({ days }) {
  const n = Math.min(days, 7)
  return (
    <svg className="cover-art" viewBox="0 -10 320 152" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect x="120" y="62" width="220" height="8" rx="3" fill="#8f9ba3" />
      <rect x="150" y="56" width="8" height="20" rx="2" fill="#c9d1d6" />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={164 + i * 20} y="18" width="17" height="96" rx="4" fill="var(--red)" />
          <rect x={167 + i * 20} y="26" width="2" height="80" rx="1" fill="rgba(255,255,255,.22)" />
        </g>
      ))}
      {n === 0 && <rect x="164" y="18" width="17" height="96" rx="4" fill="none" stroke="#5b6a74" strokeWidth="2" strokeDasharray="5 5" />}
    </svg>
  )
}

export function WorkoutPlans() {
  return (
    <Collection title="Workout plans" subtitle="Each plan holds the days of your split. Open a plan to add days, then a day to add exercises."
      accent={PLATE.workouts} path="/workout-plan" fields={planFields} noun="plan" layout="cards"
      emptyText="A plan groups your training days, for example a 4-day upper/lower split.">
      {(p, actions) => (
        <article className="plan-card">
          <Link to={`/workouts/${p.id}`} className={`plan-cover ${p.picture ? 'has-photo' : ''}`} style={p.picture ? { backgroundImage: `linear-gradient(90deg, rgba(12,19,23,.75), rgba(12,19,23,.1)), url("${p.picture}")` } : undefined} aria-hidden="true" tabIndex={-1}>
            {!p.picture && <PlanCover days={p.daysCount} />}
            <span className="plan-days"><b>{p.daysCount}</b>{p.daysCount === 1 ? 'day' : 'days'}</span>
          </Link>
          <div className="plan-body">
            <h3><Link to={`/workouts/${p.id}`}>{p.name}</Link></h3>
            {p.description ? <p className="muted clamp">{p.description}</p> : <p className="muted">No description</p>}
          </div>
          <Actions {...actions} open={`/workouts/${p.id}`} openLabel="Open days" />
        </article>
      )}
    </Collection>
  )
}

function DayTile({ planId, d, actions, index }) {
  const { items } = useResource(`/workout-plans/${planId}/days/${d.id}/exercises`)
  const sets = items.reduce((s, e) => s + (e.sets || 0), 0)
  return (
    <article className="day">
      <div className="day-top">
        <span className="day-num">Day {index + 1}</span>
        {d.expectedTime > 0 && <span className="muted small">{minutes(d.expectedTime)}</span>}
      </div>
      <h3><Link to={`/workouts/${planId}/days/${d.id}`}>{d.name}</Link></h3>
      {d.description && <p className="muted clamp">{d.description}</p>}
      {items.length > 0 ? (
        <ul className="day-preview">
          {items.slice(0, 4).map((e) => <li key={e.id}><span>{e.name}</span><span>{e.sets} × {e.repeat}</span></li>)}
          {items.length > 4 && <li className="muted">+{items.length - 4} more</li>}
        </ul>
      ) : <p className="day-none">No exercises yet</p>}
      <dl className="day-meta">
        <div><dt>Exercises</dt><dd>{items.length}</dd></div>
        <div><dt>Sets</dt><dd>{sets}</dd></div>
        {d.totalRepeat > 0 && <div><dt>Rounds</dt><dd>{d.totalRepeat}</dd></div>}
      </dl>
      <Actions {...actions} open={`/workouts/${planId}/days/${d.id}`} openLabel="Exercises" />
    </article>
  )
}

export function WorkoutPlanDetail() {
  const { planId } = useParams()
  const { data: plan } = useOne(`/workout-plan/${planId}`)
  return (
    <Collection title={plan?.name || 'Workout plan'} subtitle={plan?.description}
      accent={PLATE.workouts} crumbs={[{ to: '/workouts', label: 'Workout plans' }]}
      path={`/workout-plans/${planId}/days`} fields={dayFields} noun="training day" layout="grid"
      emptyText="Add the days of this plan, like Push, Pull and Legs. Then open a day to add its exercises.">
      {(d, actions) => <DayTile planId={planId} d={d} actions={actions} index={actions.index} />}
    </Collection>
  )
}

function SetDots({ count, done, onToggle, name }) {
  return (
    <div className="set-dots" role="group" aria-label={`Sets for ${name}`}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" className={`set-dot ${i < done ? 'on' : ''}`}
          aria-pressed={i < done} aria-label={`Set ${i + 1}`} onClick={() => onToggle(i)}>
          {i + 1}
        </button>
      ))}
    </div>
  )
}

export function WorkoutDayDetail() {
  const { planId, dayId } = useParams()
  const { data: plan } = useOne(`/workout-plan/${planId}`)
  const { data: day } = useOne(`/workout-plans/${planId}/days/${dayId}`)
  const session = useSession(dayId)

  return (
    <Collection title={day?.name || 'Training day'} subtitle={day?.description}
      accent={PLATE.workouts}
      crumbs={[{ to: '/workouts', label: 'Workout plans' }, { to: `/workouts/${planId}`, label: plan?.name || 'Plan' }]}
      path={`/workout-plans/${planId}/days/${dayId}/exercises`} fields={exerciseFields} noun="exercise"
      emptyText="List the exercises for this day with sets and reps. You can tick off each set while you train."
      summary={(items) => {
        const sets = items.reduce((s, e) => s + (e.sets || 0), 0)
        const done = items.reduce((s, e) => s + Math.min(session.done[e.id] || 0, e.sets || 0), 0)
        const reps = items.reduce((s, e) => s + (e.sets || 0) * (e.repeat || 0), 0)
        return (
          <div className="session card">
            <div className="session-nums">
              <div><b>{items.length}</b><span>exercises</span></div>
              <div><b>{sets}</b><span>working sets</span></div>
              <div><b>{reps}</b><span>total reps</span></div>
              {day?.expectedTime > 0 && <div><b>{minutes(day.expectedTime)}</b><span>planned</span></div>}
            </div>
            <div className="session-progress">
              <div className="progress big"><span style={{ width: `${sets ? (done / sets) * 100 : 0}%` }} /></div>
              <p>{done === sets && sets > 0 ? 'Session complete. Good work.' : `${done} of ${sets} sets done today`}
                {done > 0 && <button className="btn-link" onClick={session.reset}>Reset</button>}</p>
            </div>
          </div>
        )
      }}>
      {(e, actions) => {
        const done = session.done[e.id] || 0
        const finished = e.sets > 0 && done >= e.sets
        return (
          <article className={`exercise ${finished ? 'finished' : ''}`}>
            <span className="ex-num">{actions.index + 1}</span>
            <Thumb src={e.picture} alt={e.name} color={PLATE.workouts} />
            <div className="row-main">
              <h3>{e.name}</h3>
              {e.description && <p className="muted clamp">{e.description}</p>}
            </div>
            <span className="sets"><b>{e.sets}</b> × <b>{e.repeat}</b></span>
            {e.sets > 0 && <SetDots count={e.sets} done={done} name={e.name} onToggle={(i) => session.toggle(e.id, i)} />}
            <Actions {...actions} />
          </article>
        )
      }}
    </Collection>
  )
}
