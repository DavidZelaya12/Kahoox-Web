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
  options: OptionOut[]
}

export type QuestionSetDetailOut = {
  id: number
  title: string
  visibility: QuestionSetVisibility
  base_points: number
  questions: QuestionOut[]
}

export type QuestionSetIn = {
  title: string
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
