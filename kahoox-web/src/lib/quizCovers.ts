import { useSyncExternalStore } from 'react'
import {
  derivedCoverKey,
  getCoverOption,
  isCoverKey,
} from '../data/coverCatalog'

// La elección del docente se guarda en este navegador; si no eligió ninguna,
// la portada se deriva del id del cuestionario.
const STORAGE_KEY = 'kahux.quizCovers'
const CHANGE_EVENT = 'kahux:quiz-covers'

function readChoices(): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '{}',
    )
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

export function getCoverKey(id: number): string {
  const chosen = readChoices()[id]
  return isCoverKey(chosen) ? getCoverOption(chosen).key : derivedCoverKey(id)
}

export function setCoverKey(id: number, key: string) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...readChoices(), [id]: key }),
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

export function useCoverKey(id: number): string {
  return useSyncExternalStore(subscribe, () => getCoverKey(id))
}
