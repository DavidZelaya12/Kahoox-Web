const HOST_TOKEN_KEY = 'kahoox.hostToken'

export function getHostToken(): string | null {
  try {
    return localStorage.getItem(HOST_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setHostToken(token: string) {
  try {
    localStorage.setItem(HOST_TOKEN_KEY, token)
  } catch {
    // Sin storage disponible la sesión dura lo que dure la pestaña.
  }
}

export function clearHostToken() {
  try {
    localStorage.removeItem(HOST_TOKEN_KEY)
  } catch {
    // Nada que limpiar.
  }
}
