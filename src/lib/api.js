const rawApiBase = (
  import.meta.env.VITE_API_BASE_URL || 'https://litepos.onrender.com/api/v1'
).replace(/\/+$/, '')

export const API_BASE = rawApiBase.endsWith('/api/v1') ? rawApiBase : `${rawApiBase}/api/v1`

export const POS_APP_URL = (import.meta.env.VITE_POS_APP_URL || '').trim().replace(/\/+$/, '')

async function parseApiResponse(res) {
  const raw = await res.json().catch(() => ({}))
  const success = raw.success ?? raw.Success
  const message = raw.message ?? raw.Message
  const data = raw.data ?? raw.Data
  if (!res.ok || success === false) {
    const err = new Error(message || 'Request failed. Please try again.')
    err.data = data
    throw err
  }
  return { success, message, data }
}

export async function apiGet(path, signal) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  })
  return parseApiResponse(res)
}

export async function apiPost(path, payload, signal) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  })
  return parseApiResponse(res)
}
