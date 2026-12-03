import { apiRequest } from './http'
import type { GameOut, HostParticipantRow } from './types'

const gamePath = (code: string) => `/api/host/games/${encodeURIComponent(code)}`

/** Partidas del docente (requieren sesión docente). */
export const gamesApi = {
  create: (setId: number) =>
    apiRequest<GameOut>(`/api/host/games?set_id=${setId}`, { method: 'POST' }),

  participantsKey: (code: string) => `${gamePath(code)}/participants`,

  participants: (code: string) =>
    apiRequest<HostParticipantRow[]>(`${gamePath(code)}/participants`),

  start: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/start`, { method: 'POST' }),

  close: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/close`, { method: 'POST' }),

  finish: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/finish`, { method: 'POST' }),
}

/**
 * Marca la partida como terminada en el API sin bloquear la navegación
 * (la partida en vivo aún es mock). Un 409 significa que ya estaba cerrada.
 */
export function finishGameInBackground(code: string) {
  gamesApi.finish(code).catch(() => undefined)
}
