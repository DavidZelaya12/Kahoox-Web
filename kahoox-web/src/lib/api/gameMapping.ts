import { ANSWER_SLOTS } from '../../data/quizStore'
import type { HistorySession, Player, Question } from '../../data/types'
import type {
  GameListRow,
  GameResultsOut,
  GuestQuestionOut,
  HostParticipantRow,
} from './types'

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

/** Fila del ranking en vivo (precisión sobre las respuestas enviadas). */
export function toLivePlayer(row: HostParticipantRow): Player {
  return {
    id: String(row.id),
    nickname: row.nickname,
    initials: row.nickname.charAt(0).toUpperCase(),
    avatarColor: row.avatar_color,
    score: row.score,
    streak: row.streak,
    accuracy: percent(row.accuracy),
    rank: row.rank,
    previousRank: row.previous_rank ?? undefined,
  }
}

/** Porcentaje de aciertos de una pregunta a partir del reparto por opción. */
export function questionAccuracy(
  options: Array<{ count: number; is_correct: boolean }>,
) {
  const answered = options.reduce((sum, option) => sum + option.count, 0)
  if (!answered) return 0
  const correct = options
    .filter((option) => option.is_correct)
    .reduce((sum, option) => sum + option.count, 0)
  return percent(correct / answered)
}

/**
 * Pregunta del alumno con el color y la forma de cada posición. Con
 * `correctIds` (tras revelar) marca las correctas.
 */
export function toGuestQuestion(
  question: GuestQuestionOut,
  correctIds: number[] = [],
): Question {
  const options = [...question.options].sort((a, b) => a.idx - b.idx)
  return {
    id: String(question.id),
    prompt: question.text,
    category: 'Opción múltiple',
    points: 0,
    timeLimitSeconds: question.time_limit_seconds,
    imageUrl: question.image_url ?? undefined,
    options: options.slice(0, ANSWER_SLOTS.length).map((option, index) => ({
      id: String(option.id),
      text: option.label,
      color: ANSWER_SLOTS[index].color,
      shape: ANSWER_SLOTS[index].shape,
      isCorrect: correctIds.includes(option.id),
    })),
  }
}

/** Aciertos sobre el total de preguntas a partir del porcentaje del jugador. */
export function correctAnswers(player: Player, questionCount: number) {
  return Math.round((player.accuracy / 100) * questionCount)
}
