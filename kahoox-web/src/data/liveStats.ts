import type { JoinedPlayer, LiveRoom } from './liveRoom'
import { getFilledOptions } from './quizStore'
import {
  mockFinalLeaderboard,
  mockSessionResult,
  mockWaitingPlayers,
} from './mockData'
import type { Player, Question } from './types'

// Los 24 jugadores mock "responden" de forma determinista según el tiempo
// transcurrido; las respuestas reales de estudiantes en otras pestañas se suman.
const SIMULATED_RESPONSE_RATE = 0.92
const ANSWER_WEIGHTS = [0.58, 0.2, 0.13, 0.09]

export type AnswerStats = {
  counts: Record<string, number>
  answered: number
  total: number
}

function easeOut(progress: number) {
  return 1 - (1 - progress) ** 3
}

export function getTotalPlayers(room: LiveRoom) {
  return mockWaitingPlayers.length + room.joinedPlayers.length
}

export function getAnswerStats(room: LiveRoom, now: number): AnswerStats {
  const question = room.quiz.questions[room.questionIndex]
  const total = getTotalPlayers(room)
  const counts: Record<string, number> = {}
  if (!question || !room.questionStartedAt) {
    return { counts, answered: 0, total }
  }

  const options = getFilledOptions(question)
  const correct = options.find((option) => option.isCorrect)
  const ordered = correct
    ? [correct, ...options.filter((option) => option !== correct)]
    : options

  const elapsed = (now - room.questionStartedAt) / 1000
  const progress = room.questionClosed
    ? 1
    : Math.min(elapsed / (question.timeLimitSeconds * 0.8), 1)
  const simulated = Math.round(
    mockWaitingPlayers.length * SIMULATED_RESPONSE_RATE * easeOut(progress),
  )

  let assigned = 0
  ordered.forEach((option, index) => {
    const isLast = index === ordered.length - 1
    const share = isLast
      ? simulated - assigned
      : Math.round(simulated * (ANSWER_WEIGHTS[index] ?? 0))
    counts[option.id] = Math.max(share, 0)
    assigned += counts[option.id]
  })

  let real = 0
  Object.values(room.answers).forEach((answer) => {
    if (answer.questionIndex !== room.questionIndex) return
    counts[answer.optionId] = (counts[answer.optionId] ?? 0) + 1
    real += 1
  })

  return { counts, answered: simulated + real, total }
}

export function getRoundLeaderboard(
  room: LiveRoom,
  completedQuestions: number,
): Player[] {
  const totalQuestions = Math.max(room.quiz.questions.length, 1)
  const progress = Math.min(completedQuestions / totalQuestions, 1)

  return mockFinalLeaderboard.map((player) => ({
    ...player,
    score: Math.round((player.score * progress) / 10) * 10,
  }))
}

export function personalizeLeaderboard(
  leaderboard: Player[],
  student: JoinedPlayer,
): Player[] {
  const index = leaderboard.findIndex(
    (player) => player.nickname === 'Sofía M.',
  )
  if (index === -1) return leaderboard

  return leaderboard.map((player, position) =>
    position === index
      ? {
          ...player,
          id: student.id,
          nickname: student.nickname,
          initials: student.initials,
          avatarColor: student.avatarColor,
        }
      : player,
  )
}

// Sustituye al jugador mock por el estudiante con su puntuación real y reordena.
export function rankWithStudent(
  leaderboard: Player[],
  student: JoinedPlayer,
  studentScore: number,
): Player[] {
  const personalized = personalizeLeaderboard(leaderboard, student).map(
    (player) =>
      player.id === student.id ? { ...player, score: studentScore } : player,
  )

  return [...personalized]
    .sort((a, b) => b.score - a.score)
    .map((player, index) => ({ ...player, rank: index + 1 }))
}

export function correctAnswers(player: Player, questionCount: number) {
  return Math.round((player.accuracy / 100) * questionCount)
}

export function getQuestionAccuracy(questions: Question[]) {
  const base = mockSessionResult.questionAccuracy
  return questions.map((question, index) => ({
    questionId: question.id,
    label: `P${index + 1}`,
    prompt: question.prompt,
    accuracy: base[index % base.length].accuracy,
  }))
}

export function getAverageAccuracy(questions: Question[]) {
  const values = getQuestionAccuracy(questions).map((item) => item.accuracy)
  if (!values.length) return 0
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  )
}
