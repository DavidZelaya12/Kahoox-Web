import type { LiveRoom } from './liveRoom'

export type StudentResult = {
  questionIndex: number
  status: 'correct' | 'incorrect' | 'timeout'
  points: number
  seconds: number | null
}

export const STREAK_BONUS = 50
const storageKey = (pin: string) => `mockStudentResults:${pin}`

export function readStudentResults(pin: string): StudentResult[] {
  try {
    const stored = sessionStorage.getItem(storageKey(pin))
    return stored ? (JSON.parse(stored) as StudentResult[]) : []
  } catch {
    return []
  }
}

export function saveStudentResult(pin: string, result: StudentResult) {
  const others = readStudentResults(pin).filter(
    (item) => item.questionIndex !== result.questionIndex,
  )
  sessionStorage.setItem(
    storageKey(pin),
    JSON.stringify(
      [...others, result].sort((a, b) => a.questionIndex - b.questionIndex),
    ),
  )
}

export function getStreak(results: StudentResult[]) {
  let streak = 0
  for (let index = results.length - 1; index >= 0; index--) {
    if (results[index].status !== 'correct') break
    streak += 1
  }
  return streak
}

// Puntuación estilo Kahoot: hasta 1000 pts, la mitad depende de la rapidez.
export function computeStudentResult(
  room: LiveRoom,
  playerId: string,
  questionIndex: number,
  previous: StudentResult[],
): StudentResult {
  const question = room.quiz.questions[questionIndex]
  const answer = room.answers[playerId]

  if (!question || !answer || answer.questionIndex !== questionIndex) {
    return { questionIndex, status: 'timeout', points: 0, seconds: null }
  }

  const option = question.options.find((item) => item.id === answer.optionId)
  const seconds = room.questionStartedAt
    ? Math.max((answer.answeredAt - room.questionStartedAt) / 1000, 0.1)
    : question.timeLimitSeconds / 2

  if (!option?.isCorrect) {
    return { questionIndex, status: 'incorrect', points: 0, seconds }
  }

  const speed = Math.min(seconds / question.timeLimitSeconds, 1)
  const base = Math.round((question.points * (1 - speed / 2)) / 10) * 10
  const streak = getStreak(
    previous.filter((item) => item.questionIndex < questionIndex),
  )

  return {
    questionIndex,
    status: 'correct',
    points: base + streak * STREAK_BONUS,
    seconds,
  }
}
