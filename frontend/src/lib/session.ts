export interface SessionUser {
  id: string
  name: string
  email: string
  plan: string
}

const TOKEN_KEY = "auth_token"
const USER_KEY = "user"

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getSessionUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

/** Extracts a readable error message from an axios/fetch error. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const anyErr = error as { response?: { data?: { error?: string } }; message?: string }
  return anyErr?.response?.data?.error || (anyErr?.message && !anyErr.message.startsWith("Request failed") ? anyErr.message : fallback)
}
