import { useEffect, useState, useSyncExternalStore } from 'react'
import { mockCurrentPlayer, mockRoom } from './mockData'
import { getQuiz } from './quizStore'
import type { Player, Quiz } from './types'

export type LivePhase =
  'waiting' | 'question' | 'leaderboard' | 'finished' | 'closed'

export type JoinedPlayer = Pick<
  Player,
  'id' | 'nickname' | 'initials' | 'avatarColor'
>

export type LiveAnswer = {
  questionIndex: number
  optionId: string
  answeredAt: number
}

// Estado compartido entre la pestaña del docente y las de los estudiantes.
// Vive en localStorage para que el evento `storage` sincronice las pestañas.
export type LiveRoom = {
  pin: string
  quiz: Quiz
  phase: LivePhase
  questionIndex: number
  questionStartedAt: number | null
  questionClosed: boolean
  joinedPlayers: JoinedPlayer[]
  answers: Record<string, LiveAnswer>
}

const CHANGE_EVENT = 'mock-live-room-change'
const storageKey = (pin: string) => `mockLiveRoom:${pin}`

function fallbackQuiz(): Quiz {
  return getQuiz(mockRoom.quizId)!
}

function createRoom(pin: string, quiz: Quiz = fallbackQuiz()): LiveRoom {
  return {
    pin,
    quiz,
    phase: 'waiting',
    questionIndex: 0,
    questionStartedAt: null,
    questionClosed: false,
    joinedPlayers: [],
    answers: {},
  }
}

const snapshotCache = new Map<string, { raw: string | null; room: LiveRoom }>()

export function getLiveRoom(pin: string): LiveRoom {
  const raw = localStorage.getItem(storageKey(pin))
  const cached = snapshotCache.get(pin)
  if (cached && cached.raw === raw) return cached.room

  let room = createRoom(pin)
  if (raw) {
    try {
      room = JSON.parse(raw) as LiveRoom
    } catch {
      // Estado corrupto: se usa una sala nueva.
    }
  }

  snapshotCache.set(pin, { raw, room })
  return room
}

export function updateLiveRoom(
  pin: string,
  updater: (room: LiveRoom) => LiveRoom,
): LiveRoom {
  const next = updater(getLiveRoom(pin))
  localStorage.setItem(storageKey(pin), JSON.stringify(next))
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return next
}

// Una sala "existe" si alguien la creó en este navegador y sigue abierta.
export function isJoinableRoom(pin: string) {
  const raw = localStorage.getItem(storageKey(pin))
  if (!raw) return false
  const phase = getLiveRoom(pin).phase
  return phase !== 'closed' && phase !== 'finished'
}

export function deleteLiveRoom(pin: string) {
  localStorage.removeItem(storageKey(pin))
  snapshotCache.delete(pin)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function resetLiveRoom(pin: string, quiz: Quiz) {
  updateLiveRoom(pin, () => createRoom(pin, quiz))
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(CHANGE_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(CHANGE_EVENT, callback)
  }
}

export function useLiveRoom(pin: string): LiveRoom {
  return useSyncExternalStore(subscribe, () => getLiveRoom(pin))
}

export function startQuestion(pin: string, questionIndex: number) {
  return updateLiveRoom(pin, (room) => ({
    ...room,
    phase: 'question',
    questionIndex,
    questionStartedAt: Date.now(),
    questionClosed: false,
  }))
}

export function useNow(intervalMs = 250) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return now
}

export function getSecondsLeft(room: LiveRoom, now: number) {
  const question = room.quiz.questions[room.questionIndex]
  if (!question || !room.questionStartedAt) return 0
  if (room.questionClosed) return 0

  const elapsed = (now - room.questionStartedAt) / 1000
  return Math.max(0, Math.ceil(question.timeLimitSeconds - elapsed))
}

export function getCurrentStudent(): JoinedPlayer {
  try {
    const stored = sessionStorage.getItem('mockStudentPlayer')
    if (stored) return JSON.parse(stored) as JoinedPlayer
  } catch {
    // Sin jugador guardado se usa el jugador mock.
  }
  return mockCurrentPlayer
}
