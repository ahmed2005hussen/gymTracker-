const TOKEN_KEY = 'hadidy.token'
const USER_KEY = 'hadidy.user'

export const session = {
  get token() { return localStorage.getItem(TOKEN_KEY) },
  get username() { return localStorage.getItem(USER_KEY) },
  save({ token, username }) {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, username)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

const listeners = new Set()
export const onUnauthorized = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (session.token) headers.Authorization = `Bearer ${session.token}`

  let res
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new ApiError('The server is not reachable. Start the backend on port 8080 and try again.', 0)
  }

  const type = res.headers.get('content-type') || ''
  const data = type.includes('json') ? await res.json().catch(() => null) : await res.text()

  if (!res.ok) {
    if (res.status === 401 && session.token) {
      session.clear()
      listeners.forEach((fn) => fn())
    }
    const message = (data && typeof data === 'object' && (data.message || data.password)) ||
      (typeof data === 'string' && data) || `Request failed (${res.status})`
    throw new ApiError(message, res.status)
  }
  return data
}

/** Removes empty strings so PATCH only sends what the user filled in. */
export function clean(values) {
  return Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== '' && v !== null && v !== undefined),
  )
}
