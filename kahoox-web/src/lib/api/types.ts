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
  answered_count: number
  accuracy: number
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

export type GameStateOut = {
  status: GameStatus
  current_index: number | null
  current_question_id: number | null
  question_count: number
  answered_count: number
  score: number
  streak: number
  rank: number
  participant_count: number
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
