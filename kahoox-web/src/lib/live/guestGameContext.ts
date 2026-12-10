import { createContext, useContext } from 'react'
import type { GamePlayer } from '../../data/types'
import type {
  AnswerOut,
  GuestQuestionOut,
  GuestSummaryOut,
  HostParticipantRow,
  LiveStateOut,
} from '../api/types'
import type { GuestSession } from '../guest/session'
import type { SocketStatus } from './gameSocket'

export type GuestAnswer = {
  optionId: number
  /** Milisegundos desde que se abrió la pregunta hasta el envío. */
  elapsedMs: number | null
  result: AnswerOut | null
}

export type GuestReveal = {
  questionId: number
  correctOptionIds: number[]
}

export type GuestGameContextValue = {
  code: string
  session: GuestSession
  title: string
  live: LiveStateOut | null
  question: GuestQuestionOut | null
  me: GuestSummaryOut | null
  leaderboard: HostParticipantRow[]
  participantCount: number
  reveal: GuestReveal | null
  /** Respuestas enviadas por id de pregunta. */
  answers: Record<number, GuestAnswer>
  cancelled: boolean
  offsetMs: number
  socket: SocketStatus
  submitAnswer: (optionId: number) => Promise<AnswerOut>
  leave: () => Promise<void>
}

export const GuestGameContext = createContext<GuestGameContextValue | null>(
  null,
)

export function useGuestGame() {
  const value = useContext(GuestGameContext)
  if (!value) throw new Error('useGuestGame fuera de GuestGameProvider')
  return value
}

const DEFAULT_AVATAR_COLOR = '#46178f'

/** Jugador actual para la cabecera (datos del API si ya llegaron). */
export function useGuestPlayer(): GamePlayer {
  const { session, me } = useGuestGame()
  const nickname = me?.nickname ?? session.nickname
  return {
    id: String(session.participantId),
    nickname,
    initials: nickname.charAt(0).toUpperCase(),
    avatarColor:
      me?.avatar_color ?? session.avatarColor ?? DEFAULT_AVATAR_COLOR,
  }
}
