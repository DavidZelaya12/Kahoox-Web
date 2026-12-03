import { useSyncExternalStore } from 'react'
import type { QuizCoverTone } from '../data/types'

// Las portadas son un catálogo fijo del front. La elección del docente se
// guarda en este navegador; si no eligió ninguna, se deriva del id.
const STORAGE_KEY = 'kahux.quizCovers'
const CHANGE_EVENT = 'kahux:quiz-covers'

export const COVER_OPTIONS: { tone: QuizCoverTone; label: string }[] = [
  { tone: 'general', label: 'General' },
  { tone: 'biology', label: 'Ciencias' },
  { tone: 'history', label: 'Historia' },
  { tone: 'math', label: 'Matemáticas' },
  { tone: 'literature', label: 'Lectura' },
]

const DERIVED_ORDER: QuizCoverTone[] = [
  'biology',
  'history',
  'math',
  'literature',
  'general',
]

function readChoices(): Record<string, QuizCoverTone> {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '{}',
    )
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, QuizCoverTone>)
      : {}
  } catch {
    return {}
  }
}

export function getCoverTone(id: number): QuizCoverTone {
  const chosen = readChoices()[id]
  if (COVER_OPTIONS.some((option) => option.tone === chosen)) return chosen
  return DERIVED_ORDER[Math.abs(id) % DERIVED_ORDER.length]
}

export function setCoverTone(id: number, tone: QuizCoverTone) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...readChoices(), [id]: tone }),
  )
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(CHANGE_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(CHANGE_EVENT, callback)
  }
}

export function useCoverTone(id: number): QuizCoverTone {
  return useSyncExternalStore(subscribe, () => getCoverTone(id))
}
