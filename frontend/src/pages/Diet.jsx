import { Link, useParams } from 'react-router-dom'
import Collection from '../components/Collection'
import { DeleteButton, Thumb } from '../components/ui'
import { PLATE } from '../components/Plate'
import { useOne, useResource } from '../lib/useResource'

const dietFields = [
  { name: 'title', label: 'Title', required: true, placeholder: 'Lean bulk, 2800 kcal', wide: true },
  { name: 'description', label: 'Description', type: 'textarea' },
]

const mealFields = [
  { name: 'name', label: 'Meal', required: true, placeholder: 'Chicken, rice and salad' },
  { name: 'time', label: 'Time', type: 'time' },
  { name: 'calories', label: 'Calories (kcal)', type: 'number' },
  { name: 'protein', label: 'Protein (g)', type: 'number' },
  { name: 'carbs', label: 'Carbs (g)', type: 'number' },
  { name: 'fats', label: 'Fats (g)', type: 'number' },
  { name: 'photo', label: 'Photo URL', type: 'url', wide: true },
  { name: 'recipe', label: 'Recipe', type: 'textarea' },
]

const MACROS = [
  { k: 'protein', label: 'Protein', kcal: 4, c: 'var(--green)' },
  { k: 'carbs', label: 'Carbs', kcal: 4, c: 'var(--yellow)' },
  { k: 'fats', label: 'Fats', kcal: 9, c: 'var(--red)' },
]

function totals(meals) {
  return meals.reduce((a, m) => ({
    calories: a.calories + (m.calories || 0), protein: a.protein + (m.protein || 0),
    carbs: a.carbs + (m.carbs || 0), fats: a.fats + (m.fats || 0),
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 })
}

function MacroBar({ t, thin }) {
  const kcal = MACROS.reduce((s, m) => s + t[m.k] * m.kcal, 0)
  if (!kcal) return <div className={`macro-bar ${thin ? 'thin' : ''} empty`} />
  return (
    <div className={`macro-bar ${thin ? 'thin' : ''}`} role="img"
      aria-label={MACROS.map((m) => `${m.label} ${Math.round((t[m.k] * m.kcal / kcal) * 100)}%`).join(', ')}>
      {MACROS.map((m) => <span key={m.k} style={{ flexGrow: t[m.k] * m.kcal, background: m.c }} />)}
    </div>
  )
}

const Actions = ({ edit, remove, open, openLabel }) => (
  <div className="row-actions">
    {open && <Link className="btn small solid" to={open}>{openLabel}</Link>}
    <button className="btn small ghost" onClick={edit}>Edit</button>
    <DeleteButton onDelete={remove} />
  </div>
)

function DietCard({ d, actions }) {
  const { items } = useResource(`/diet-plans/${d.id}/meals`)
  const t = totals(items)
  return (
    <article className="diet-card">
      <div className="diet-kcal"><b>{Math.round(t.calories).toLocaleString('en-US')}</b><span>kcal a day</span></div>
      <h3><Link to={`/diet/${d.id}`}>{d.title}</Link></h3>
      {d.description && <p className="muted clamp">{d.description}</p>}
      <MacroBar t={t} thin />
      <p className="muted small">{d.mealsCount} {d.mealsCount === 1 ? 'meal' : 'meals'}, {Math.round(t.protein)} g protein</p>
      <Actions {...actions} open={`/diet/${d.id}`} openLabel="Open meals" />
    </article>
  )
}

export function DietPlans() {
  return (
    <Collection title="Diet plans" subtitle="Open a plan to add its meals. Calories and macros add up on their own."
      accent={PLATE.diet} path="/diet-plans" fields={dietFields} noun="diet plan" layout="grid"
      emptyText="A diet plan holds your meals and their macros.">
      {(d, actions) => <DietCard d={d} actions={actions} />}
    </Collection>
  )
}

function DayTotals({ meals }) {
  const t = totals(meals)
  const kcal = MACROS.reduce((s, m) => s + t[m.k] * m.kcal, 0) || 1
  return (
    <div className="macros card">
      <div className="macros-total"><b>{Math.round(t.calories).toLocaleString('en-US')}</b><span>kcal across {meals.length} meals</span></div>
      <div className="macros-split">
        <MacroBar t={t} />
        <ul className="macro-legend">
          {MACROS.map((m) => (
            <li key={m.k}><i style={{ background: m.c }} /><b>{Math.round(t[m.k])} g</b> {m.label.toLowerCase()} <span className="muted">{Math.round((t[m.k] * m.kcal / kcal) * 100)}%</span></li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function DietPlanDetail() {
  const { dietId } = useParams()
  const { data: plan } = useOne(`/diet-plans/${dietId}`)
  return (
    <Collection title={plan?.title || 'Diet plan'} subtitle={plan?.description}
      accent={PLATE.diet} crumbs={[{ to: '/diet', label: 'Diet plans' }]}
      path={`/diet-plans/${dietId}/meals`} fields={mealFields} noun="meal" layout="timeline"
      sort={(a, b) => (a.time || '99').localeCompare(b.time || '99')}
      emptyText="Add the meals of the day with their calories and macros."
      summary={(meals) => <DayTotals meals={meals} />}>
      {(m, actions) => (
        <article className="meal">
          <span className="meal-time">{m.time ? m.time.slice(0, 5) : 'Any time'}</span>
          <div className="meal-card">
            <Thumb src={m.photo} alt={m.name} color={PLATE.diet} />
            <div className="row-main">
              <h3>{m.name}</h3>
              <p className="meal-macros"><b>{Math.round(m.calories || 0)} kcal</b> P {m.protein || 0} g, C {m.carbs || 0} g, F {m.fats || 0} g</p>
              <MacroBar t={{ protein: m.protein || 0, carbs: m.carbs || 0, fats: m.fats || 0 }} thin />
              {m.recipe && <p className="muted clamp">{m.recipe}</p>}
            </div>
            <Actions {...actions} />
          </div>
        </article>
      )}
    </Collection>
  )
}
