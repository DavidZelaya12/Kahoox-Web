/** Sesión del estudiante en una partida (token de invitado del API). */
export type GuestSession = {
  code: string
  participantId: number
  nickname: string
  token: string
  /** `#rrggbb` elegido en el perfil. */
  avatarColor?: string
}

const storageKey = (code: string) => `kahux.guest:${code}`

export function getGuestSession(code: string): GuestSession | null {
  try {
    const raw = sessionStorage.getItem(storageKey(code))
    return raw ? (JSON.parse(raw) as GuestSession) : null
  } catch {
    return null
  }
}

export function setGuestSession(session: GuestSession) {
  sessionStorage.setItem(storageKey(session.code), JSON.stringify(session))
}

export function clearGuestSession(code: string) {
  sessionStorage.removeItem(storageKey(code))
}
