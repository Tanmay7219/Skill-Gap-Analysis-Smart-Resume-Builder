const TOKEN_KEY = 'careercraft-api-token'
const configuredBase = import.meta.env.VITE_API_BASE_URL || '/api'
const API_BASE = configuredBase.replace(/\/+$/, '')

function getBrowserStorage(name) {
  try {
    return window[name]
  } catch {
    return null
  }
}

export function readToken() {
  try {
    return getBrowserStorage('sessionStorage')?.getItem(TOKEN_KEY)
      || getBrowserStorage('localStorage')?.getItem(TOKEN_KEY)
      || ''
  } catch {
    // A blocked storage API must never prevent the public frontend from rendering.
    return ''
  }
}

export function saveToken(token, remember = false) {
  const session = getBrowserStorage('sessionStorage')
  const local = getBrowserStorage('localStorage')
  try { session?.removeItem(TOKEN_KEY) } catch { /* Storage may be blocked. */ }
  try { local?.removeItem(TOKEN_KEY) } catch { /* Storage may be blocked. */ }
  try {
    ;(remember ? local : session)?.setItem(TOKEN_KEY, token)
  } catch {
    // Authentication persistence is unavailable, but the public site can still run.
  }
}

export function clearToken() {
  try { getBrowserStorage('sessionStorage')?.removeItem(TOKEN_KEY) } catch { /* Ignore blocked storage. */ }
  try { getBrowserStorage('localStorage')?.removeItem(TOKEN_KEY) } catch { /* Ignore blocked storage. */ }
}

async function request(path, { method = 'GET', body, token = readToken(), isMultipart = false } = {}) {
  const headers = {}
  if (body !== undefined && !isMultipart) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isMultipart ? body : JSON.stringify(body),
    })
  } catch (cause) {
    const error = new Error('Cannot reach CareerCraft API. Start the Spring Boot backend and try again.')
    error.cause = cause
    throw error
  }

  let result = null
  if (response.status !== 204) {
    const responseText = await response.text()
    if (responseText) {
      try {
        result = JSON.parse(responseText)
      } catch {
        result = { message: 'The server returned an invalid response.' }
      }
    }
  }
  if (!response.ok) {
    const error = new Error(result?.message || result?.error || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return result
}

export const api = {
  signUp: (profile, password) => request('/auth/register', {
    method: 'POST',
    body: { ...profile, password },
    token: '',
  }),
  signIn: (email, password, remember) => request('/auth/login', {
    method: 'POST',
    body: { email, password, remember },
    token: '',
  }),
  googleSignIn: (credential, remember) => request('/auth/google', {
    method: 'POST',
    body: { credential, remember },
    token: '',
  }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getProfile: async () => {
    const result = await request('/auth/me')
    return { user: result.user || result }
  },
  updateProfile: async (profile) => {
    const result = await request('/auth/me', { method: 'PUT', body: profile })
    return { user: result.user || result }
  },
  changePassword: (currentPassword, newPassword) => request('/auth/password', {
    method: 'PUT',
    body: { currentPassword, newPassword },
  }),
  getNotificationPreferences: () => request('/auth/preferences'),
  updateNotificationPreferences: (preferences) => request('/auth/preferences', {
    method: 'PUT',
    body: preferences,
  }),
  deleteAccount: () => request('/auth/me', { method: 'DELETE' }),
  getResumes: async () => {
    const result = await request('/resumes')
    return { resumes: Array.isArray(result) ? result : result.resumes || [] }
  },
  saveResume: async (resume) => {
    const result = resume.id
      ? await request(`/resumes/${encodeURIComponent(resume.id)}`, { method: 'PUT', body: resume })
      : await request('/resumes', { method: 'POST', body: resume })
    return { resume: result.resume || result }
  },
  deleteResume: (id) => request(`/resumes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  analyzeSkills: (analysis) => request('/skills/analyze', { method: 'POST', body: analysis }),
  extractLegacyDoc: (file) => {
    const body = new FormData()
    body.append('file', file)
    return request('/resumes/extract-doc', { method: 'POST', body, isMultipart: true })
  },
  getSkillHistory: () => request('/skills/history'),
  getSkillRecommendations: () => request('/skills/recommendations'),
}
