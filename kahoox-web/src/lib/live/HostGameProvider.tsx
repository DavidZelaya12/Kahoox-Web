import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useParams } from 'react-router-dom'
import { gamesApi } from '../api/games'
import { ApiError } from '../api/http'
import type {
  HostGameStateOut,
  HostParticipantRow,
  LiveStateOut,
  OptionResultOut,
  QuestionOut,
} from '../api/types'
import { getHostToken } from '../auth/token'
import { serverOffset } from './clock'
import { useGameSocket, type GameSocketMessage } from './gameSocket'
import { HostGameContext } from './hostGameContext'

const POLL_MS = 2000
const REFRESH_DEBOUNCE_MS = 250

function mergeState(
  game: HostGameStateOut,
  state: LiveStateOut,
): HostGameStateOut {
  return { ...game, ...state }
}

/**
 * Partida en vivo del docente. Mantiene el WebSocket abierto mientras se
 * navega entre sala de espera, control en vivo y clasificación.
 */
export function HostGameProvider() {
  const { pin = '' } = useParams()
  const [game, setGame] = useState<HostGameStateOut | null>(null)
  const [offsetMs, setOffsetMs] = useState(0)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [cancelled, setCancelled] = useState(false)
  const refreshTimer = useRef<number | undefined>(undefined)
  const token = getHostToken()

  const apply = useCallback((next: HostGameStateOut) => {
    setGame(next)
    setOffsetMs(serverOffset(next.server_time))
    setLoadError(false)
  }, [])

  const refresh = useCallback(async () => {
    try {
      apply(await gamesApi.state(pin))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) setNotFound(true)
      else setLoadError(true)
    }
  }, [apply, pin])

  // Muchos eventos seguidos (cada respuesta) se agrupan en una sola recarga.
  const scheduleRefresh = useCallback(() => {
    window.clearTimeout(refreshTimer.current)
    refreshTimer.current = window.setTimeout(
      () => void refresh(),
      REFRESH_DEBOUNCE_MS,
    )
  }, [refresh])

  useEffect(() => () => window.clearTimeout(refreshTimer.current), [])

  const onMessage = useCallback(
    ({ event, data }: GameSocketMessage) => {
      switch (event) {
        case 'snapshot':
          apply(data as unknown as HostGameStateOut)
          return
        case 'question_opened': {
          const state = data.state as LiveStateOut
          setOffsetMs(serverOffset(state.server_time))
          setGame((current) =>
            current
              ? {
                  ...mergeState(current, state),
                  current_question: data.question as QuestionOut,
                  answered_count: 0,
                  option_counts: [],
                }
              : current,
          )
          return
        }
        case 'game_started':
        case 'question_closed':
        case 'question_revealed': {
          const state = data.state as LiveStateOut
          const leaderboard = data.leaderboard as
            HostParticipantRow[] | undefined
          setGame((current) =>
            current
              ? {
                  ...mergeState(current, state),
                  status: event === 'game_started' ? 1 : current.status,
                  leaderboard: leaderboard ?? current.leaderboard,
                }
              : current,
          )
          return
        }
        case 'leaderboard_updated':
          setGame((current) =>
            current
              ? {
                  ...current,
                  leaderboard: data.leaderboard as HostParticipantRow[],
                }
              : current,
          )
          return
        case 'question_stats':
          setGame((current) =>
            current
              ? {
                  ...current,
                  answered_count: data.answered_count as number,
                  participant_count: data.participant_count as number,
                  option_counts: data.option_counts as OptionResultOut[],
                }
              : current,
          )
          return
        case 'game_finished': {
          const state = data.state as LiveStateOut
          setCancelled(Boolean(data.cancelled_at))
          setGame((current) =>
            current ? { ...mergeState(current, state), status: 2 } : current,
          )
          return
        }
        case 'participant_joined':
        case 'participant_left':
          scheduleRefresh()
          return
      }
    },
    [apply, scheduleRefresh],
  )

  const socket = useGameSocket('host', pin, token, onMessage)

  // Carga inicial y, sin WebSocket, consulta periódica del estado.
  useEffect(() => {
    if (socket === 'open' || notFound) return
    const first = window.setTimeout(() => void refresh(), 0)
    const id = window.setInterval(() => void refresh(), POLL_MS)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(id)
    }
  }, [socket, notFound, refresh])

  const currentQuestionId = game?.current_question_id ?? null

  const start = useCallback(async () => {
    await gamesApi.start(pin)
    await refresh()
  }, [pin, refresh])

  const next = useCallback(async () => {
    apply(await gamesApi.next(pin))
  }, [apply, pin])

  const closeQuestion = useCallback(async () => {
    if (currentQuestionId === null) return
    apply(await gamesApi.closeQuestion(pin, currentQuestionId))
  }, [apply, currentQuestionId, pin])

  const reveal = useCallback(async () => {
    if (currentQuestionId === null) return
    await gamesApi.revealQuestion(pin, currentQuestionId)
    await refresh()
  }, [currentQuestionId, pin, refresh])

  const finish = useCallback(async () => {
    try {
      await gamesApi.finish(pin)
    } catch (error) {
      // 409: ya estaba terminada (otra pestaña o fin automático).
      if (!(error instanceof ApiError && error.status === 409)) throw error
    }
    await refresh()
  }, [pin, refresh])

  const closeRoom = useCallback(async () => {
    try {
      await gamesApi.close(pin)
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 409)) throw error
    }
    setCancelled(true)
    await refresh()
  }, [pin, refresh])

  return (
    <HostGameContext.Provider
      value={{
        code: pin,
        game,
        notFound,
        loadError,
        cancelled: cancelled || Boolean(game?.cancelled),
        offsetMs,
        socket,
        start,
        next,
        closeQuestion,
        reveal,
        finish,
        closeRoom,
      }}
    >
      <Outlet />
    </HostGameContext.Provider>
  )
}
