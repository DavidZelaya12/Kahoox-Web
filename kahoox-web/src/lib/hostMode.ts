import { useLocation } from 'react-router-dom'

export type HostStep = 'espera' | 'en-vivo' | 'clasificacion' | 'resultados'

// Las pantallas del anfitrión se comparten entre el portal docente
// (/docente/salas/...) y el Modo Blitz (/blitz/salas/..., sin sesión).
export function useHostMode() {
  const { pathname } = useLocation()
  const isBlitz = pathname.startsWith('/blitz')
  const roomBase = isBlitz ? '/blitz/salas' : '/docente/salas'

  return {
    isBlitz,
    homePath: isBlitz ? '/blitz' : '/docente',
    roomPath: (pin: string, step: HostStep) => `${roomBase}/${pin}/${step}`,
    // Sin bottom nav en Blitz no hace falta reservar su espacio en móvil.
    mainPadding: isBlitz ? 'pb-8 md:pb-0' : 'pb-28 md:pb-0',
  }
}
