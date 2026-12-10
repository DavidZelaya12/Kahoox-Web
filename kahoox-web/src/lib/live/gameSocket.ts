import { useEffect, useRef, useState } from 'react'

/** Mensaje servidor → cliente del protocolo de Django Channels. */
export type GameSocketMessage = {
  event: string
  data: Record<string, unknown>
}

export type SocketStatus =
  /** Primer intento de conexión en curso. */
  | 'connecting'
  /** Autenticado y recibiendo eventos. */
  | 'open'
  /** Se cayó; reintentando con espera creciente. */
  | 'reconnecting'
  /** El servidor rechazó el token (código 4401): no se reintenta. */
  | 'unauthorized'

type Role = 'host' | 'guest'

const PING_MS = 10_000
const MAX_RETRY_MS = 8_000
const UNAUTHORIZED = 4401

function socketUrl(role: Role, code: string) {
  const api = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
  const base = api
    ? api.replace(/^http/, 'ws')
    : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`
  return `${base}/ws/${role}/games/${encodeURIComponent(code)}/`
}

/**
 * Conexión en vivo a una partida. El token va en el primer mensaje (el
 * navegador no deja mandar cabeceras en el handshake). Tras autenticar llega
 * un `snapshot` con el estado completo; al reconectar llega otro, así que no
 * hace falta reproducir eventos perdidos.
 */
export function useGameSocket(
  role: Role,
  code: string,
  token: string | null,
  onMessage: (message: GameSocketMessage) => void,
): SocketStatus {
  const [status, setStatus] = useState<SocketStatus>('connecting')
  const handler = useRef(onMessage)

  useEffect(() => {
    handler.current = onMessage
  })

  useEffect(() => {
    if (!code || !token) return

    let socket: WebSocket | null = null
    let retryTimer: number | undefined
    let pingTimer: number | undefined
    let attempts = 0
    let disposed = false

    function connect() {
      socket = new WebSocket(socketUrl(role, code))

      socket.onmessage = (event) => {
        let message: GameSocketMessage
        try {
          message = JSON.parse(event.data as string) as GameSocketMessage
        } catch {
          return
        }

        if (message.event === 'auth_required') {
          socket?.send(JSON.stringify({ type: 'auth', token }))
          return
        }
        if (message.event === 'pong') return
        if (message.event === 'snapshot') {
          attempts = 0
          setStatus('open')
          window.clearInterval(pingTimer)
          pingTimer = window.setInterval(() => {
            if (socket?.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ type: 'ping' }))
            }
          }, PING_MS)
        }
        handler.current(message)
      }

      socket.onclose = (event) => {
        window.clearInterval(pingTimer)
        if (disposed) return
        if (event.code === UNAUTHORIZED) {
          setStatus('unauthorized')
          return
        }
        setStatus('reconnecting')
        const delay = Math.min(500 * 2 ** attempts, MAX_RETRY_MS)
        attempts += 1
        retryTimer = window.setTimeout(connect, delay)
      }
    }

    connect()

    return () => {
      disposed = true
      window.clearTimeout(retryTimer)
      window.clearInterval(pingTimer)
      if (socket) {
        socket.onclose = null
        socket.onmessage = null
        socket.close(1000)
      }
    }
  }, [role, code, token])

  return status
}
