import { mockQuizzes } from './mockData'
import type {
  AnswerColor,
  AnswerOption,
  AnswerShape,
  Question,
  Quiz,
} from './types'

const STORAGE_KEY = 'mockQuizzes'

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

function placeholderQuestion(quiz: Quiz, index: number): Question {
  const correctIndex = index % ANSWER_SLOTS.length

  return {
    id: `${quiz.id}-q${index + 1}`,
    prompt: `Pregunta ${index + 1} de ${quiz.title}`,
    category: quiz.subject,
    points: 1000,
    timeLimitSeconds: 20,
    options: ANSWER_SLOTS.map((slot, optionIndex) => ({
      id: `${quiz.id}-q${index + 1}-o${optionIndex + 1}`,
      text: `Respuesta ${String.fromCharCode(65 + optionIndex)}`,
      color: slot.color,
      shape: slot.shape,
      isCorrect: optionIndex === correctIndex,
    })),
  }
}

// Los cuestionarios del dataset solo traen el número de preguntas; se completan
// con preguntas genéricas para que el editor y la partida tengan contenido.
function withQuestions(quiz: Quiz): Quiz {
  if (quiz.questions.length >= quiz.questionCount) return quiz

  const questions = [...quiz.questions]
  for (let index = questions.length; index < quiz.questionCount; index++) {
    questions.push(placeholderQuestion(quiz, index))
  }

  return { ...quiz, questions }
}

export function loadQuizzes(): Quiz[] {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as Quiz[]
  } catch {
    // Si el JSON está corrupto se vuelve al dataset.
  }

  return mockQuizzes.map(withQuestions)
}

function persist(quizzes: Quiz[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes))
}

export function getQuiz(quizId: string): Quiz | undefined {
  return loadQuizzes().find((quiz) => quiz.id === quizId)
}

export function saveQuiz(quiz: Quiz): Quiz {
  const quizzes = loadQuizzes()
  const isPublishable = quiz.questions.length >= MIN_QUESTIONS_TO_PUBLISH
  const saved: Quiz = {
    ...quiz,
    questionCount: quiz.questions.length,
    status:
      quiz.status === 'published' && isPublishable ? 'published' : 'draft',
    updatedLabel: 'Editado hoy',
  }
  const index = quizzes.findIndex((item) => item.id === quiz.id)

  if (index === -1) quizzes.unshift(saved)
  else quizzes[index] = saved

  persist(quizzes)
  return saved
}

export function createDraftQuiz(): Quiz {
  const reusable = loadQuizzes().find(
    (quiz) => quiz.status === 'draft' && !quiz.title && !quiz.questions.length,
  )
  if (reusable) return reusable

  return saveQuiz({
    id: createId('cuestionario'),
    title: '',
    subject: 'General',
    description: 'Cuestionario en preparación.',
    questionCount: 0,
    updatedLabel: 'Editado hoy',
    coverTone: 'general',
    status: 'draft',
    questions: [],
  })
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
