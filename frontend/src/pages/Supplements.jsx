import Collection from '../components/Collection'
import { DeleteButton } from '../components/ui'
import { PLATE } from '../components/Plate'
import { money } from '../lib/format'

const fields = [
  { name: 'name', label: 'Name', required: true, placeholder: 'Creatine monohydrate' },
  { name: 'price', label: 'Price (EGP)', type: 'number', required: true },
  { name: 'picture', label: 'Image URL', type: 'url', wide: true },
  { name: 'description', label: 'How you take it', type: 'textarea', placeholder: '5 g every morning' },
]

export default function Supplements() {
  return (
    <Collection title="Supplements" subtitle="What you take, how you take it and what it costs."
      accent={PLATE.supplements} path="/supplements" fields={fields} noun="supplement"
      layout="grid" emptyText="Track what you take and what it costs."
      summary={(items) => {
        const total = items.reduce((s, i) => s + (i.price || 0), 0)
        const top = [...items].sort((a, b) => (b.price || 0) - (a.price || 0))[0]
        return (
          <div className="supp-summary card">
            <div><b>{money(total)}</b><span>for the whole stack</span></div>
            <div><b>{items.length}</b><span>items</span></div>
            {top && <div><b>{top.name}</b><span>biggest cost, {Math.round(((top.price || 0) / (total || 1)) * 100)}% of the stack</span></div>}
          </div>
        )
      }}>
      {(s, { edit, remove }) => (
        <article className="supp">
          <div className="supp-jar" style={s.picture ? { backgroundImage: `url("${s.picture}")` } : undefined} aria-hidden="true">
            {!s.picture && <span>{s.name[0]}</span>}
          </div>
          <h3>{s.name}</h3>
          {s.description ? <p className="muted clamp">{s.description}</p> : <p className="muted">No notes</p>}
          <div className="supp-foot">
            <p className="price">{money(s.price)}</p>
            <div className="row-actions">
              <button className="btn small ghost" onClick={edit}>Edit</button>
              <DeleteButton onDelete={remove} />
            </div>
          </div>
        </article>
      )}
    </Collection>
  )
}
