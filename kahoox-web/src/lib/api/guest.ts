import { apiRequest } from './http'
import type {
  GamePublicOut,
  GameStateOut,
  JoinIn,
  JoinOut,
  OkOut,
} from './types'

const gamePath = (code: string) =>
  `/api/guest/games/${encodeURIComponent(code)}`

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })

/** Endpoints del estudiante. El token es el de invitado de esa partida. */
export const guestApi = {
  infoKey: (code: string) => gamePath(code),

  info: (code: string) => apiRequest<GamePublicOut>(gamePath(code)),

  join: (code: string, payload: JoinIn) =>
    apiRequest<JoinOut>(`${gamePath(code)}/join`, {
      method: 'POST',
      body: payload,
    }),

  stateKey: (code: string) => `${gamePath(code)}/state`,

  state: (code: string, token: string) =>
    apiRequest<GameStateOut>(`${gamePath(code)}/state`, {
      headers: bearer(token),
    }),

  leave: (code: string, token: string) =>
    apiRequest<OkOut>(`${gamePath(code)}/leave`, {
      method: 'POST',
      headers: bearer(token),
    }),
}
