import { ANSWER_SLOTS, createId } from '../../data/quizStore'
import type { Question, Quiz, QuizCoverTone } from '../../data/types'
import type {
  QuestionIn,
  QuestionOut,
  QuestionSetDetailOut,
  QuestionSetOut,
} from './types'

/** Título con el que se crea un cuestionario nuevo (el API exige ≥ 10). */
export const DEFAULT_QUIZ_TITLE = 'Cuestionario sin título'
export const MIN_QUIZ_TITLE_LENGTH = 10
export const MIN_PROMPT_LENGTH = 3

const VISIBILITY_PUBLIC = 1

// La portada no se guarda en el API: se deriva del id para que sea estable.
const COVER_TONES: QuizCoverTone[] = [
  'biology',
  'history',
  'math',
  'literature',
  'general',
]

export function coverToneFor(id: number): QuizCoverTone {
  return COVER_TONES[Math.abs(id) % COVER_TONES.length]
}

export function parseApiId(value: string): number | null {
  return /^\d+$/.test(value) ? Number(value) : null
}

/** El título por defecto se muestra como vacío en la UI. */
export function displayTitle(title: string) {
  return title === DEFAULT_QUIZ_TITLE ? '' : title
}

export function toQuestion(
  question: QuestionOut,
  basePoints: number,
): Question {
  const options = [...question.options].sort((a, b) => a.idx - b.idx)

  return {
    id: String(question.id),
    prompt: question.text,
    category: 'Opción múltiple',
    points: basePoints,
    timeLimitSeconds: question.time_limit_seconds,
    // El color y la forma dependen de la posición; se rellenan hasta 4 huecos.
    options: ANSWER_SLOTS.map((slot, index) => {
      const option = options[index]
      return {
        id: option?.id != null ? String(option.id) : createId('opcion'),
        text: option?.label ?? '',
        color: slot.color,
        shape: slot.shape,
        isCorrect: option?.is_correct ?? false,
      }
    }),
  }
}

export function toQuiz(set: QuestionSetOut | QuestionSetDetailOut): Quiz {
  const id = set.id ?? 0
  const questions =
    'questions' in set
      ? [...set.questions]
          .sort((a, b) => a.idx - b.idx)
          .map((question) => toQuestion(question, set.base_points))
      : []

  return {
    id: String(id),
    title: displayTitle(set.title),
    subject: '',
    description: '',
    questionCount: questions.length,
    updatedLabel: '',
    coverTone: coverToneFor(id),
    status: set.visibility === VISIBILITY_PUBLIC ? 'published' : 'draft',
    questions,
  }
}

export function toQuestionIn(question: Question): QuestionIn {
  return {
    text: question.prompt.trim(),
    time_limit_seconds: question.timeLimitSeconds,
    options: question.options
      .filter((option) => option.text.trim())
      .map((option) => ({
        label: option.text.trim(),
        is_correct: Boolean(option.isCorrect),
      })),
  }
}
