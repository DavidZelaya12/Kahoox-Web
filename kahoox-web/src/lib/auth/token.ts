const HOST_TOKEN_KEY = 'kahux.hostToken'
/** Clave anterior al cambio de nombre del proyecto (Kahoox → Kahux). */
const LEGACY_HOST_TOKEN_KEY = 'kahoox.hostToken'

export function getHostToken(): string | null {
  try {
    const token = localStorage.getItem(HOST_TOKEN_KEY)
    if (token) return token

    // Sesiones guardadas con la clave antigua: se pasan a la nueva.
    const legacy = localStorage.getItem(LEGACY_HOST_TOKEN_KEY)
    if (legacy) {
      localStorage.setItem(HOST_TOKEN_KEY, legacy)
      localStorage.removeItem(LEGACY_HOST_TOKEN_KEY)
    }
    return legacy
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
    localStorage.removeItem(LEGACY_HOST_TOKEN_KEY)
  } catch {
    // Nada que limpiar.
  }
}
