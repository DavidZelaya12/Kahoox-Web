export type Teacher = {
  id: string
  fullName: string
  email: string
  institution: string
}

export type AnswerColor = 'red' | 'blue' | 'amber' | 'green'
export type AnswerShape = 'triangle' | 'diamond' | 'circle' | 'square'

export type AnswerOption = {
  id: string
  text: string
  color: AnswerColor
  shape: AnswerShape
  isCorrect?: boolean
}

export type Question = {
  id: string
  prompt: string
  category?: string
  points: number
  timeLimitSeconds: number
  imageUrl?: string
  options: AnswerOption[]
}

export type QuizCoverTone =
  'biology' | 'history' | 'math' | 'literature' | 'general'

export type QuizStatus = 'published' | 'draft'

export type Quiz = {
  id: string
  title: string
  subject: string
  description: string
  questionCount: number
  updatedLabel: string
  coverTone: QuizCoverTone
  status: QuizStatus
  questions: Question[]
}

export type RoomStatus = 'waiting' | 'live' | 'finished'

export type Room = {
  pin: string
  quizId: string
  status: RoomStatus
  playerCount: number
}

export type Player = {
  id: string
  nickname: string
  initials: string
  avatarColor: string
  score: number
  streak: number
  accuracy: number
  rank: number
  previousRank?: number
}

export type HistorySession = {
  id: string
  pin: string
  quizId: string
  quizTitle: string
  dateLabel: string
  playerCount: number
  accuracy: number
}

export type QuestionAccuracy = {
  questionId: string
  label: string
  accuracy: number
}

export type SessionResult = {
  id: string
  quizId: string
  quizTitle: string
  playerCount: number
  questionCount: number
  accuracy: number
  leaderboard: Player[]
  questionAccuracy: QuestionAccuracy[]
}
