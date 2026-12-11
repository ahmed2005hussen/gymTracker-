import { useState } from 'react'
import { useResource } from '../lib/useResource'
import { useToast } from '../lib/ui-state'
import { Empty, ErrorNote, FormModal, Loading, PageHeader } from './ui'

const cap = (s) => s[0].toUpperCase() + s.slice(1)

/**
 * A page that lists one REST collection with add / edit / delete.
 * `children(item, { edit, remove, index })` renders each item.
 */
export default function Collection({
  title, subtitle, crumbs, accent, path, fields, noun, emptyText, children, layout = 'rows', summary, sort,
}) {
  const res = useResource(path)
  const toast = useToast()
  const [modal, setModal] = useState(null)

  const items = sort ? [...res.items].sort(sort) : res.items
  const remove = async (item) => {
    await res.remove(item.id)
    toast(`${cap(noun)} deleted`)
  }
  const open = () => setModal({ mode: 'create' })

  return (
    <section className="page" style={{ '--accent': accent }}>
      <PageHeader title={title} subtitle={subtitle} crumbs={crumbs} accent={accent}>
        <button className="btn primary" onClick={open}><span aria-hidden="true">+</span> Add {noun}</button>
      </PageHeader>

      {summary && !res.loading && items.length > 0 && summary(items)}

      <ErrorNote error={res.error} />
      {res.loading ? <Loading /> : items.length === 0 && !res.error ? (
        <Empty accent={accent} title={`No ${noun}s yet`} text={emptyText}
          action={<button className="btn primary" onClick={open}>Add your first {noun}</button>} />
      ) : (
        <ul className={`list ${layout}`}>
          {items.map((item, index) => (
            <li key={item.id} style={{ '--n': index }}>
              {children(item, { edit: () => setModal({ mode: 'edit', item }), remove: () => remove(item), index })}
            </li>
          ))}
        </ul>
      )}

      {modal && (
        <FormModal
          title={modal.mode === 'create' ? `New ${noun}` : `Edit ${noun}`}
          submitLabel={modal.mode === 'create' ? `Add ${noun}` : 'Save changes'}
          fields={fields}
          initial={modal.item}
          onClose={() => setModal(null)}
          onSubmit={async (v) => {
            if (modal.mode === 'create') {
              await res.create(v)
              toast(`${cap(noun)} added`)
            } else {
              await res.update(modal.item.id, v)
              toast('Changes saved')
            }
          }}
        />
      )}
    </section>
  )
}
