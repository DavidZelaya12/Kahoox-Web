import { createContext, useContext } from 'react'
import type { HostGameStateOut } from '../api/types'
import type { SocketStatus } from './gameSocket'

export type HostGameContextValue = {
  code: string
  /** Estado en vivo; `null` mientras carga por primera vez. */
  game: HostGameStateOut | null
  /** El API respondió 404 (código inexistente o de otro docente). */
  notFound: boolean
  loadError: boolean
  /** La sala se cerró sin jugar (`/close`). */
  cancelled: boolean
  offsetMs: number
  socket: SocketStatus
  start: () => Promise<void>
  next: () => Promise<void>
  closeQuestion: () => Promise<void>
  reveal: () => Promise<void>
  finish: () => Promise<void>
  closeRoom: () => Promise<void>
}

export const HostGameContext = createContext<HostGameContextValue | null>(null)

export function useHostGame() {
  const value = useContext(HostGameContext)
  if (!value) throw new Error('useHostGame fuera de HostGameProvider')
  return value
}
