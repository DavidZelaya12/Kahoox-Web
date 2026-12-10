import { useEffect, useState } from 'react'

/**
 * Diferencia entre el reloj del servidor y el del navegador, para que el
 * temporizador coincida en todos los dispositivos aunque su hora no.
 */
export function serverOffset(serverTime: string | null | undefined) {
  if (!serverTime) return 0
  const parsed = Date.parse(serverTime)
  return Number.isNaN(parsed) ? 0 : parsed - Date.now()
}

/** Segundos que faltan para `deadline` (redondeado hacia arriba, mínimo 0). */
export function secondsUntil(
  deadline: string | null | undefined,
  offsetMs: number,
  now: number,
) {
  if (!deadline) return 0
  const end = Date.parse(deadline)
  if (Number.isNaN(end)) return 0
  return Math.max(0, Math.ceil((end - (now + offsetMs)) / 1000))
}

/** Hora actual que se refresca cada `intervalMs` mientras `active`. */
export function useNow(active = true, intervalMs = 250) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [active, intervalMs])

  return now
}
