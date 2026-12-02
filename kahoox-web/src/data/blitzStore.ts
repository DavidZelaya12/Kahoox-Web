import { mockRoom } from './mockData'
import { createEmptyQuestion, createId } from './quizStore'
import type { Question, Quiz } from './types'

// El Modo Blitz no guarda nada en la cuenta: el borrador vive solo en esta
// pestaña (sessionStorage) para no perderlo al volver desde la sala.
const DRAFT_KEY = 'blitzDraft'
const PIN_KEY = 'blitzPin'

export const BLITZ_MAX_QUESTIONS = 20
export const BLITZ_DEFAULT_TITLE = 'Blitz rápido'

export type BlitzDraft = {
  title: string
  questions: Question[]
}

export function emptyBlitzDraft(): BlitzDraft {
  return { title: '', questions: [createEmptyQuestion()] }
}

export function loadBlitzDraft(): BlitzDraft {
  try {
    const stored = sessionStorage.getItem(DRAFT_KEY)
    if (stored) {
      const draft = JSON.parse(stored) as BlitzDraft
      if (draft.questions.length) return draft
    }
  } catch {
    // Borrador corrupto: se empieza de cero.
  }
  return emptyBlitzDraft()
}

export function saveBlitzDraft(draft: BlitzDraft) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function clearBlitzDraft() {
  sessionStorage.removeItem(DRAFT_KEY)
}

export function getPreviousBlitzPin() {
  return sessionStorage.getItem(PIN_KEY)
}

export function rememberBlitzPin(pin: string) {
  sessionStorage.setItem(PIN_KEY, pin)
}

export function createBlitzPin() {
  let pin = mockRoom.pin
  while (pin === mockRoom.pin) {
    pin = String(Math.floor(100000 + Math.random() * 900000))
  }
  return pin
}

export function buildBlitzQuiz(draft: BlitzDraft): Quiz {
  const questions = draft.questions.map((question) => ({
    ...question,
    prompt: question.prompt.trim(),
    options: question.options
      .map((option) => ({ ...option, text: option.text.trim() }))
      .filter((option) => option.text),
  }))

  return {
    id: createId('blitz'),
    title: draft.title.trim() || BLITZ_DEFAULT_TITLE,
    subject: 'Blitz',
    description: 'Partida rápida sin cuenta.',
    questionCount: questions.length,
    updatedLabel: 'Ahora',
    coverTone: 'general',
    status: 'published',
    questions,
  }
}
