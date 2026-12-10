import type { AnswerColor, AnswerOption, AnswerShape, Question } from './types'

export const MIN_QUESTIONS_TO_PUBLISH = 10
export const TIME_LIMIT_OPTIONS = [10, 20, 30, 60] as const
export const PROMPT_MAX_LENGTH = 120

export const ANSWER_SLOTS: Array<{ color: AnswerColor; shape: AnswerShape }> = [
  { color: 'red', shape: 'triangle' },
  { color: 'blue', shape: 'diamond' },
  { color: 'amber', shape: 'circle' },
  { color: 'green', shape: 'square' },
]

export function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function createEmptyQuestion(): Question {
  return {
    id: createId('pregunta'),
    prompt: '',
    category: 'Opción múltiple',
    points: 1000,
    timeLimitSeconds: 20,
    options: ANSWER_SLOTS.map((slot): AnswerOption => ({
      id: createId('opcion'),
      text: '',
      color: slot.color,
      shape: slot.shape,
      isCorrect: false,
    })),
  }
}

export function duplicateQuestion(question: Question): Question {
  return {
    ...question,
    id: createId('pregunta'),
    options: question.options.map((option) => ({
      ...option,
      id: createId('opcion'),
    })),
  }
}

export const MIN_ANSWERS = 2

export function getFilledOptions(question: Question) {
  return question.options.filter((option) => option.text.trim())
}

export function getQuestionIssue(question: Question): string | null {
  const filled = getFilledOptions(question)

  if (!question.prompt.trim()) return 'Falta el enunciado.'
  if (filled.length < MIN_ANSWERS) return 'Necesita al menos 2 respuestas.'
  if (filled.filter((option) => option.isCorrect).length !== 1) {
    return 'Marca una respuesta correcta.'
  }
  return null
}
