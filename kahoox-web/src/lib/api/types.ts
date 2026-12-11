/** Contratos exactos que expone el backend (Django Ninja). */

export type UserOut = {
  id: number
  username: string
  display_name: string
}

export type AuthOut = {
  token: string
  user: UserOut
}

export type LoginIn = {
  username: string
  password: string
}

export type RegisterIn = {
  username: string
  display_name: string
  password: string
}

export type UserUpdateIn = {
  username?: string
  display_name?: string
}

export type ChangePasswordIn = {
  current_password: string
  new_password: string
}

export type OkOut = {
  ok: boolean
}

export type QuestionSetVisibility = 0 | 1 | 2

export type QuestionSetOut = {
  id: number | null
  title: string
  subject: string
  description: string
  visibility: QuestionSetVisibility
  shuffle_questions: boolean
  shuffle_options: boolean
  base_points: number
  question_count: number
}

export type OptionOut = {
  id: number | null
  idx: number
  label: string
  is_correct: boolean
}

export type QuestionOut = {
  id: number
  idx: number
  text: string
  question_type: number
  time_limit_seconds: number
  image_url: string | null
  options: OptionOut[]
}

export type QuestionSetDetailOut = {
  id: number
  title: string
  subject: string
  description: string
  visibility: QuestionSetVisibility
  base_points: number
  questions: QuestionOut[]
}

export type QuestionSetIn = {
  title: string
  subject?: string
  description?: string
  visibility?: QuestionSetVisibility
  shuffle_questions?: boolean
  shuffle_options?: boolean
  base_points?: number
}

export type QuestionSetUpdateIn = Partial<QuestionSetIn>

export type OptionIn = {
  label: string
  is_correct?: boolean
}

export type QuestionIn = {
  text: string
  question_type?: number
  time_limit_seconds?: number
  options: OptionIn[]
}

export type QuestionSetPage = {
  items: QuestionSetOut[]
  total: number
  page: number
  page_size: number
}

export type QuestionOrderIn = {
  question_ids: number[]
}

/** 0 = sala de espera, 1 = en curso, 2 = terminada (o cerrada). */
export type GameStatus = 0 | 1 | 2

export const GAME_STATUS = { lobby: 0, running: 1, finished: 2 } as const

export type GameOut = {
  code: string
  status: GameStatus
  started_at: string | null
  finished_at: string | null
  cancelled_at: string | null
  base_points: number
  question_order: number[]
}

export type GamePublicOut = {
  code: string
  title: string
  status: GameStatus
  question_count: number
  can_join: boolean
}

export type HostParticipantRow = {
  id: number
  nickname: string
  avatar_color: string
  score: number
  streak: number
  rank: number
  previous_rank: number | null
  answered_count: number
  accuracy: number
  /** Se vio al jugador en los últimos segundos. */
  connected: boolean
}

export type JoinIn = {
  nickname: string
  /** `#rrggbb`; el API usa morado si no se envía. */
  avatar_color?: string
}

export type JoinOut = {
  participant_id: number
  nickname: string
  avatar_color: string
  token: string
  game_title: string
  question_count: number
  status: GameStatus
}

/** Fase de la partida en vivo (estado en memoria del servidor). */
export type LivePhase = 'lobby' | 'question' | 'closed' | 'reveal' | 'finished'

/** Reloj de la pregunta actual; se repite en los eventos del WebSocket. */
export type LiveStateOut = {
  phase: LivePhase
  current_index: number | null
  current_question_id: number | null
  question_started_at: string | null
  deadline: string | null
  question_closed_at: string | null
  revealed: boolean
  /** El docente cerró la sala en vez de finalizarla. */
  cancelled: boolean
  /** Puntos máximos por pregunta (respuesta instantánea). */
  base_points: number
  question_count: number
  server_time: string
  remaining_ms: number | null
}

export type GameStateOut = LiveStateOut & {
  status: GameStatus
  answered_count: number
  score: number
  streak: number
  rank: number
  participant_count: number
  is_answered_current: boolean
  can_answer: boolean
}

export type HostGameStateOut = LiveStateOut & {
  code: string
  status: GameStatus
  question_set_title: string
  participant_count: number
  answered_count: number
  current_question: QuestionOut | null
  option_counts: OptionResultOut[]
  leaderboard: HostParticipantRow[]
}

export type PublicOptionOut = {
  id: number
  idx: number
  label: string
}

/** Pregunta tal como la ve el estudiante: sin `is_correct`. */
export type GuestQuestionOut = {
  id: number
  idx: number
  text: string
  question_type: number
  time_limit_seconds: number
  image_url: string | null
  options: PublicOptionOut[]
  index: number | null
  question_started_at: string | null
  deadline: string | null
}

export type AnswerIn = {
  question_id: number
  option_ids: number[]
  elapsed_ms?: number
}

export type AnswerOut = {
  is_correct: boolean
  points_awarded: number
  streak_after: number
  score: number
}

export type GuestAnswerResultOut = AnswerOut & {
  question_id: number
  elapsed_ms: number
  answered_at: string
  correct_option_ids: number[] | null
}

export type GuestSummaryOut = {
  participant_id: number
  nickname: string
  avatar_color: string
  score: number
  streak: number
  rank: number
  correct_count: number
  answered_count: number
  accuracy: number
}

export type QuestionRevealOut = {
  question_id: number
  correct_option_ids: number[]
  leaderboard: HostParticipantRow[]
}

export type LeaderboardPage = {
  items: HostParticipantRow[]
  total: number
  page: number
  page_size: number
}

export type GameListRow = {
  code: string
  status: GameStatus
  question_set_id: number
  question_set_title: string
  question_count: number
  participant_count: number
  /** Aciertos / respuestas, de 0 a 1. */
  accuracy: number
  started_at: string | null
  finished_at: string | null
  cancelled_at: string | null
}

export type GamePage = {
  items: GameListRow[]
  total: number
  page: number
  page_size: number
}

export type OptionResultOut = {
  option_id: number
  label: string
  count: number
  is_correct: boolean
}

export type QuestionResultOut = {
  question_id: number
  text: string
  total_answers: number
  correct_count: number
  accuracy: number
  average_elapsed_ms: number
  options: OptionResultOut[]
}

export type GameResultsOut = {
  game_code: string
  question_set_title: string
  participant_count: number
  question_count: number
  total_answers: number
  accuracy: number
  leaderboard: HostParticipantRow[]
  questions: QuestionResultOut[]
}
