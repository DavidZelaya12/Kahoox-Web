import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { DemoControls } from '../../components/game/DemoControls'
import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import {
  getCurrentStudent,
  startQuestion,
  updateLiveRoom,
  useLiveRoom,
} from '../../data/liveRoom'
import { guestApi } from '../../lib/api/guest'
import { ApiError } from '../../lib/api/http'
import { GAME_STATUS } from '../../lib/api/types'
import { useGuestState } from '../../lib/api/useGames'
import { clearGuestSession, getGuestSession } from '../../lib/guest/session'
import { useOnline } from '../../lib/useOnline'

export function StudentWaitingPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const online = useOnline()
  const [player] = useState(getCurrentStudent)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [session] = useState(() => getGuestSession(pin))
  const { data: state, error: stateError } = useGuestState(
    pin,
    session?.token ?? null,
  )
  const apiClosed =
    (state?.status === GAME_STATUS.finished && state.question_count === 0) ||
    (stateError instanceof ApiError && stateError.status === 404)
  const apiFinished =
    state?.status === GAME_STATUS.finished && state.question_count > 0

  // El docente inició la partida en el API: la parte en vivo sigue en mock.
  useEffect(() => {
    if (state?.status === GAME_STATUS.running && room.phase === 'waiting') {
      startQuestion(pin, 0)
    }
  }, [state?.status, room.phase, pin])

  // Sin sesión de invitado, o el API ya no la reconoce: volver a unirse.
  if (
    !session ||
    (stateError instanceof ApiError && stateError.status === 401)
  ) {
    return <Navigate to="/estudiante/unirse" replace />
  }

  if (room.phase === 'question' || room.phase === 'leaderboard') {
    return <Navigate to={`/estudiante/sala/${pin}/pregunta`} replace />
  }
  if (room.phase === 'finished' || apiFinished) {
    return <Navigate to={`/estudiante/sala/${pin}/clasificacion`} replace />
  }

  const playerCount = state?.participant_count ?? 1

  async function leaveRoom() {
    if (leaving || !session) return
    setLeaving(true)
    try {
      await guestApi.leave(pin, session.token)
    } catch {
      // Si la sala ya no existe o no está en espera, se sale igualmente.
    }
    clearGuestSession(pin)
    updateLiveRoom(pin, (current) => ({
      ...current,
      joinedPlayers: current.joinedPlayers.filter(
        (joined) => joined.id !== player.id,
      ),
    }))
    navigate('/estudiante/unirse')
  }

  if (room.phase === 'closed' || apiClosed) {
    return (
      <StudentGameLayout title="Sala cerrada" player={player}>
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-lg">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-error-container text-on-error-container">
            <Icon name="door_front" className="text-[32px]" />
          </span>
          <h1 className="font-display text-headline-sm text-on-surface">
            El docente cerró la sala
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Pide un código nuevo para unirte a otra partida.
          </p>
          <Link
            to="/estudiante/unirse"
            className={buttonStyles({
              size: 'md',
              fullWidth: true,
              className: 'mt-2 gap-2',
            })}
          >
            <Icon name="login" className="text-[20px]" />
            Unirme a otra sala
          </Link>
        </div>
      </StudentGameLayout>
    )
  }

  return (
    <StudentGameLayout
      title="Sala de espera"
      player={player}
      onBack={() => setLeaveOpen(true)}
      decorated
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 md:gap-8">
        <span
          aria-live="polite"
          className="mx-auto inline-flex items-center gap-2 rounded-full bg-secondary-fixed px-4 py-1.5 font-display text-label-md text-on-secondary-fixed md:hidden"
        >
          <Icon name="groups" className="text-[18px]" />
          {playerCount === 1
            ? '1 jugador en la sala'
            : `${playerCount} jugadores en la sala`}
        </span>

        <section className="relative flex flex-col items-center gap-5 overflow-hidden rounded-xl bg-surface-container-lowest px-6 py-10 text-center shadow-lg md:border-t-8 md:border-ink-primary md:px-12 md:py-14">
          <span
            aria-live="polite"
            className="hidden items-center gap-2 rounded-full bg-secondary-fixed px-4 py-1.5 font-display text-label-md text-on-secondary-fixed md:inline-flex"
          >
            <span
              className={
                online
                  ? 'h-2.5 w-2.5 rounded-full bg-secondary motion-safe:animate-pulse'
                  : 'h-2.5 w-2.5 rounded-full bg-tertiary-fixed-dim'
              }
            />
            <Icon name="groups" className="text-[18px]" />
            {playerCount === 1
              ? '1 jugador en la sala'
              : `${playerCount} jugadores en la sala`}
          </span>

          <span className="grid h-24 w-24 place-items-center rounded-full bg-primary/15 motion-safe:animate-pulse md:h-28 md:w-28 md:bg-primary-fixed md:shadow-md">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-on-primary md:bg-transparent md:text-ink-primary">
              <Icon
                name="hourglass_top"
                filled
                className="text-[40px] md:text-[48px]"
              />
            </span>
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              Esperando que el docente inicie…
            </h1>
            <p className="mx-auto max-w-md font-body text-body-lg text-on-surface-variant">
              Mantén esta pantalla abierta. La partida comenzará
              automáticamente.
            </p>
          </div>

          <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-primary-fixed px-6 py-3 font-display text-label-lg text-on-primary-fixed md:bg-primary md:text-on-primary md:shadow-lg">
            <Icon name="face" className="text-[22px]" />
            <span className="truncate">Tu pseudónimo: {player.nickname}</span>
          </p>

          <p className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
            <Icon
              name={online ? 'wifi' : 'wifi_off'}
              className={
                online
                  ? 'text-[18px] text-ink-secondary'
                  : 'text-[18px] text-ink-error'
              }
            />
            {online ? 'Conectado a la sala ' : 'Sin conexión · sala '}
            {pin.slice(0, 3)} {pin.slice(3)}
          </p>
        </section>

        <aside className="flex items-start gap-4 rounded-xl bg-surface-container p-5 md:bg-tertiary-fixed md:p-6 md:shadow-sm">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-tertiary-fixed text-on-tertiary-fixed md:bg-tertiary-fixed-dim">
            <Icon name="bolt" className="text-[24px] md:hidden" />
            <Icon
              name="lightbulb"
              className="hidden text-[24px] md:inline-block"
            />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-label-lg text-on-surface md:text-label-sm md:text-ink-tertiary md:uppercase">
              <span className="md:hidden">Consejo rápido</span>
              <span className="hidden md:inline">Tip de juego</span>
            </span>
            <p className="font-body text-body-md text-on-surface-variant md:text-on-tertiary-fixed">
              Responder más rápido suma más puntos en cada pregunta.
            </p>
          </div>
        </aside>

        <DemoControls
          description="Abre la sala del docente en otra pestaña para iniciar la partida, o simula el inicio aquí."
          actionLabel="Simular inicio"
          onAction={() => startQuestion(pin, 0)}
        />
      </div>

      <ConfirmDialog
        open={leaveOpen}
        title="¿Salir de la sala?"
        description="Dejarás de participar en esta partida. Podrás volver a entrar con el mismo código."
        confirmLabel="Salir"
        icon="logout"
        confirmVariant="danger"
        onConfirm={() => void leaveRoom()}
        onClose={() => setLeaveOpen(false)}
      />
    </StudentGameLayout>
  )
}
