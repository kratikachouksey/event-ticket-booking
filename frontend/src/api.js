const TOKEN_KEY = 'gather-access-token'
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

function readableError(payload) {
  if (payload?.error) return payload.error
  if (payload?.errors) {
    return Object.entries(payload.errors)
      .map(([field, messages]) => `${field.replaceAll('_', ' ')} ${messages.join(', ')}`)
      .join('. ')
  }
  return 'Something went wrong. Please try again.'
}

export async function api(path, { token = getToken(), method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })

  if (response.status === 204) {
    if (!response.ok) throw new Error('Request failed')
    return null
  }

  const payload = await response.json()
  if (!response.ok) throw new Error(readableError(payload))
  return payload
}
