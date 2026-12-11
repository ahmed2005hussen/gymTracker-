import { useCallback, useEffect, useState } from 'react'
import { api, clean } from './api'

/** List + create / update / delete for one REST collection. */
export function useResource(path) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    if (!path) return
    setLoading(true)
    try {
      setItems(await api(path))
      setError(null)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => { reload() }, [reload])

  const create = async (values) => {
    const created = await api(path, { method: 'POST', body: clean(values) })
    setItems((list) => [...list, created])
    return created
  }
  const update = async (id, values) => {
    const updated = await api(`${path}/${id}`, { method: 'PATCH', body: clean(values) })
    setItems((list) => list.map((i) => (i.id === id ? updated : i)))
    return updated
  }
  const remove = async (id) => {
    await api(`${path}/${id}`, { method: 'DELETE' })
    setItems((list) => list.filter((i) => i.id !== id))
  }

  return { items, loading, error, reload, create, update, remove }
}

export function useOne(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const reload = useCallback(() => {
    api(path).then(setData, setError)
  }, [path])
  useEffect(() => { reload() }, [reload])
  return { data, error, setData, reload }
}
