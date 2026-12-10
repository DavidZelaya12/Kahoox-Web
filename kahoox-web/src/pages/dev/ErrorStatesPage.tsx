import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import {
  ConnectionLostState,
  PinErrorState,
  RoomClosedState,
  TimeoutState,
} from '../../components/states/ErrorStates'
import { Icon } from '../../components/ui/Icon'
import type { GamePlayer } from '../../data/types'

// Jugador de ejemplo: esta página es solo un catálogo de estados para desarrollo.
const samplePlayer: GamePlayer = {
  id: 'demo',
  nickname: 'Sofía M.',
  initials: 'S',
  avatarColor: '#005cbc',
}

const INVALID_PIN = '999000'

export function ErrorStatesPage() {
  const player = samplePlayer

  return (
    <StudentGameLayout title="Estados de error" player={player}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 md:gap-8">
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 font-display text-label-sm text-on-primary-fixed uppercase">
              <Icon name="bug_report" className="text-[16px]" />
              Solo desarrollo · vista de estudiante
            </span>
            <h1 className="font-display text-headline-lg-mobile text-on-surface md:text-headline-lg">
              Estados de error y espera
            </h1>
            <p className="max-w-2xl font-body text-body-md text-on-surface-variant">
              Catálogo para revisar los estados críticos. En la app aparecen en
              contexto: unirse a la sala, sala de espera, pregunta y cualquier
              pantalla de partida sin conexión.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-container px-4 py-1.5 font-display text-label-md text-on-surface">
            <span className="h-2.5 w-2.5 rounded-full bg-error" />4 escenarios
          </span>
        </header>

        <div className="grid grid-cols-1 gap-4 md:gap-8 lg:grid-cols-2">
          <PinErrorState pin={INVALID_PIN} />
          <RoomClosedState />
          <TimeoutState questionLabel="Pregunta 4 de 10" />
          <ConnectionLostState />
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-title-lg text-on-surface">
            Variante banner (sin conexión durante la partida)
          </h2>
          <ConnectionLostState variant="banner" />
        </section>
      </div>
    </StudentGameLayout>
  )
}
