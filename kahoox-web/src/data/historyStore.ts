import { mockHistorySessions } from './mockData'
import type { HistorySession } from './types'

const STORAGE_KEY = 'mockHistorySessions'

export function loadHistory(): HistorySession[] {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as HistorySession[]
  } catch {
    // Si el JSON está corrupto se vuelve al dataset.
  }
  return mockHistorySessions
}

export function getHistorySessionByPin(pin: string) {
  return loadHistory().find((session) => session.pin === pin)
}

export function saveHistorySession(session: HistorySession) {
  const sessions = loadHistory().filter((item) => item.id !== session.id)
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([session, ...sessions]))
}

export function formatSessionDate(date: Date) {
  return date
    .toLocaleDateString('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .replace('.', '')
}
