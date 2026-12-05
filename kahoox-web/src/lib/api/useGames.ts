import { useMemo } from 'react'
import useSWR from 'swr'
import { isPlayedGame, toHistorySession } from './gameMapping'
import { gamesApi } from './games'
import { guestApi } from './guest'
import { GAME_STATUS } from './types'
import type { GamePage, GameResultsOut } from './types'

const POLL_MS = 2000

/** Datos públicos de la partida (título, estado), con sondeo opcional. */
export function useGameInfo(code: string, poll = false) {
  return useSWR(
    code ? guestApi.infoKey(code) : null,
    () => guestApi.info(code),
    {
      refreshInterval: poll ? POLL_MS : 0,
    },
  )
}

/** Participantes de la partida para el docente, refrescados cada 2 s. */
export function useGameParticipants(code: string, enabled = true) {
  return useSWR(
    code && enabled ? gamesApi.participantsKey(code) : null,
    () => gamesApi.participants(code),
    { refreshInterval: POLL_MS, keepPreviousData: true },
  )
}

/** Estado de la partida visto por el estudiante, refrescado cada 2 s. */
export function useGuestState(code: string, token: string | null) {
  return useSWR(
    code && token ? [guestApi.stateKey(code), token] : null,
    () => guestApi.state(code, token!),
    { refreshInterval: POLL_MS, keepPreviousData: true },
  )
}

/** Sesiones jugadas y terminadas del docente, de la más reciente a la más antigua. */
export function useHistorySessions() {
  const { data, error, isLoading, mutate } = useSWR<GamePage>(
    gamesApi.listKey(GAME_STATUS.finished),
  )
  const sessions = useMemo(
    () => data?.items.filter(isPlayedGame).map(toHistorySession),
    [data],
  )
  return { sessions, error, isLoading, mutate }
}

/** Resumen final de una partida (ranking y precisión por pregunta). */
export function useGameResults(code: string, enabled = true) {
  return useSWR<GameResultsOut>(
    code && enabled ? gamesApi.resultsKey(code) : null,
  )
}
