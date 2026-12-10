import { apiRequest } from './http'
import type {
  AnswerIn,
  AnswerOut,
  GamePublicOut,
  GameStateOut,
  GuestAnswerResultOut,
  GuestQuestionOut,
  GuestSummaryOut,
  JoinIn,
  JoinOut,
  LeaderboardPage,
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

  state: (code: string, token: string) =>
    apiRequest<GameStateOut>(`${gamePath(code)}/state`, {
      headers: bearer(token),
    }),

  currentQuestion: (code: string, token: string) =>
    apiRequest<GuestQuestionOut>(`${gamePath(code)}/questions/current`, {
      headers: bearer(token),
    }),

  answer: (code: string, token: string, payload: AnswerIn) =>
    apiRequest<AnswerOut>(`${gamePath(code)}/answers`, {
      method: 'POST',
      body: payload,
      headers: bearer(token),
    }),

  answerResult: (code: string, token: string, questionId: number) =>
    apiRequest<GuestAnswerResultOut>(
      `${gamePath(code)}/answers/${questionId}`,
      { headers: bearer(token) },
    ),

  summary: (code: string, token: string) =>
    apiRequest<GuestSummaryOut>(`${gamePath(code)}/summary`, {
      headers: bearer(token),
    }),

  leaderboard: (code: string, token: string) =>
    apiRequest<LeaderboardPage>(`${gamePath(code)}/leaderboard?page_size=100`, {
      headers: bearer(token),
    }),

  leave: (code: string, token: string) =>
    apiRequest<OkOut>(`${gamePath(code)}/leave`, {
      method: 'POST',
      headers: bearer(token),
    }),
}
