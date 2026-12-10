import type { HistorySession, Player } from '../../data/types'
import type { GameListRow, GameResultsOut, HostParticipantRow } from './types'

const percent = (ratio: number) => Math.round(ratio * 100)

export function formatSessionDate(value: string | null) {
  if (!value) return ''
  return new Date(value)
    .toLocaleDateString('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .replace('.', '')
}

/** Partidas que llegaron a jugarse y se finalizaron (no las canceladas). */
export function isPlayedGame(row: GameListRow) {
  return row.started_at !== null && row.cancelled_at === null
}

export function toHistorySession(row: GameListRow): HistorySession {
  return {
    id: row.code,
    pin: row.code,
    quizId: String(row.question_set_id),
    quizTitle: row.question_set_title,
    dateLabel: formatSessionDate(row.finished_at ?? row.started_at),
    playerCount: row.participant_count,
    accuracy: percent(row.accuracy),
  }
}

/**
 * El API da la precisión sobre las respuestas enviadas; en los resultados se
 * muestra sobre el total de preguntas (una pregunta sin responder es fallo).
 */
export function toResultPlayer(
  row: HostParticipantRow,
  questionCount: number,
): Player {
  const correct = Math.round(row.accuracy * row.answered_count)
  return {
    id: String(row.id),
    nickname: row.nickname,
    initials: row.nickname.charAt(0).toUpperCase(),
    avatarColor: row.avatar_color,
    score: row.score,
    streak: row.streak,
    accuracy: questionCount ? percent(correct / questionCount) : 0,
    rank: row.rank,
  }
}

export function toQuestionAccuracy(results: GameResultsOut) {
  return results.questions.map((question, index) => ({
    questionId: String(question.question_id),
    label: `P${index + 1}`,
    prompt: question.text,
    accuracy: percent(question.accuracy),
  }))
}
