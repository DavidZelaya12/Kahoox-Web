import { apiRequest } from './http'
import type {
  GameOut,
  GameStatus,
  HostGameStateOut,
  HostParticipantRow,
  QuestionRevealOut,
} from './types'

/** Tamaño máximo de página que acepta el API. */
export const GAMES_PAGE_SIZE = 100

const gamePath = (code: string) => `/api/host/games/${encodeURIComponent(code)}`

/** Partidas del docente (requieren sesión docente). */
export const gamesApi = {
  listKey: (status: GameStatus) =>
    `/api/host/games?status=${status}&page_size=${GAMES_PAGE_SIZE}`,

  resultsKey: (code: string) => `${gamePath(code)}/results`,

  create: (setId: number) =>
    apiRequest<GameOut>(`/api/host/games?set_id=${setId}`, { method: 'POST' }),

  participants: (code: string) =>
    apiRequest<HostParticipantRow[]>(`${gamePath(code)}/participants`),

  /** Estado completo en vivo: fase, pregunta actual, conteos y ranking. */
  state: (code: string) => apiRequest<HostGameStateOut>(gamePath(code)),

  start: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/start`, { method: 'POST' }),

  next: (code: string) =>
    apiRequest<HostGameStateOut>(`${gamePath(code)}/next`, { method: 'POST' }),

  closeQuestion: (code: string, questionId: number) =>
    apiRequest<HostGameStateOut>(
      `${gamePath(code)}/questions/${questionId}/close`,
      { method: 'POST' },
    ),

  revealQuestion: (code: string, questionId: number) =>
    apiRequest<QuestionRevealOut>(
      `${gamePath(code)}/questions/${questionId}/reveal`,
      { method: 'POST' },
    ),

  /** Cierra la sala sin jugarla (queda cancelada). */
  close: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/close`, { method: 'POST' }),

  /** Termina una partida en curso; aparece en el historial. */
  finish: (code: string) =>
    apiRequest<GameOut>(`${gamePath(code)}/finish`, { method: 'POST' }),
}
