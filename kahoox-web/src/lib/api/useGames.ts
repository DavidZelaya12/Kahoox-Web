import useSWR from 'swr'
import { gamesApi } from './games'
import { guestApi } from './guest'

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
