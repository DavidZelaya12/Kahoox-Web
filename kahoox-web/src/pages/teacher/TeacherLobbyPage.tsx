import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PlayerAvatar } from '../../components/game/PlayerAvatar'
import {
  HostBottomNav,
  HostFooter,
  HostHeader,
} from '../../components/layout/HostChrome'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { startQuestion, updateLiveRoom, useLiveRoom } from '../../data/liveRoom'
import { mockWaitingPlayers } from '../../data/mockData'
import { cn } from '../../lib/cn'
import { useHostMode } from '../../lib/hostMode'

const TOAST_DURATION_MS = 2600
const MOBILE_VISIBLE_PLAYERS = 15

function formatPin(pin: string) {
  return `${pin.slice(0, 3)} ${pin.slice(3)}`
}

export function TeacherLobbyPage() {
  const { pin = '' } = useParams()
  const { isBlitz, homePath, roomPath, mainPadding } = useHostMode()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const [toast, setToast] = useState<string | null>(null)
  const [closeOpen, setCloseOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  if (room.phase === 'question' || room.phase === 'leaderboard') {
    return <Navigate to={roomPath(pin, 'en-vivo')} replace />
  }

  const joinedIds = new Set(room.joinedPlayers.map((player) => player.id))
  const players = [...room.joinedPlayers, ...mockWaitingPlayers]
  const hiddenCount = Math.max(players.length - MOBILE_VISIBLE_PLAYERS, 0)

  function showToast(message: string) {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(
      () => setToast(null),
      TOAST_DURATION_MS,
    )
  }

  async function copyPin() {
    try {
      await navigator.clipboard.writeText(pin)
      showToast('Código copiado al portapapeles.')
    } catch {
      showToast(`No se pudo copiar. El código es ${formatPin(pin)}.`)
    }
  }

  function startGame() {
    startQuestion(pin, 0)
    navigate(roomPath(pin, 'en-vivo'))
  }

  function closeRoom() {
    updateLiveRoom(pin, (current) => ({ ...current, phase: 'closed' }))
    if (!isBlitz) sessionStorage.removeItem('mockTeacherRoom')
    navigate(homePath)
  }

  if (room.phase === 'closed' || room.phase === 'finished') {
    return (
      <div className="flex min-h-svh flex-col bg-surface">
        <HostHeader active="cuestionarios" />
        <main
          className={`flex flex-1 items-center justify-center px-4 pt-16 ${mainPadding}`}
        >
          <div className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
            <Icon name="door_front" className="text-[40px] text-primary" />
            <h1 className="font-display text-headline-sm text-on-surface">
              {room.phase === 'closed'
                ? 'Esta sala está cerrada'
                : 'Esta partida ya terminó'}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {isBlitz
                ? 'Crea un Blitz nuevo cuando quieras.'
                : 'Inicia una sala nueva desde tus cuestionarios.'}
            </p>
            <Link
              to={homePath}
              className={buttonStyles({ size: 'md', className: 'mt-2 gap-2' })}
            >
              <Icon
                name={isBlitz ? 'bolt' : 'arrow_back'}
                className="text-[20px]"
              />
              {isBlitz ? 'Crear otro Blitz' : 'Volver a mis cuestionarios'}
            </Link>
          </div>
        </main>
        <HostFooter />
        <HostBottomNav active="cuestionarios" />
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <HostHeader active="cuestionarios" />

      <main className={`flex flex-1 flex-col pt-16 ${mainPadding}`}>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="relative flex flex-col gap-5 overflow-hidden rounded-xl bg-primary p-6 text-on-primary shadow-lg md:p-10 lg:flex-row lg:items-center lg:justify-between">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary-container"
            />
            <div className="relative flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3 py-1 font-display text-label-sm text-on-primary-container uppercase">
                  <span className="h-2 w-2 rounded-full bg-tertiary-fixed-dim motion-safe:animate-pulse" />
                  Sala de espera
                </span>
              </div>
              <h1 className="font-display text-headline-lg-mobile text-on-primary md:text-display-lg">
                {room.quiz.title || 'Cuestionario sin título'}
              </h1>
              <p className="hidden font-body text-body-lg text-primary-fixed md:block">
                Pide a tus estudiantes que entren en{' '}
                <Link
                  to="/estudiante/unirse"
                  target="_blank"
                  className="font-display font-extrabold text-on-primary underline decoration-tertiary-fixed-dim decoration-2 underline-offset-4"
                >
                  kahux · Unirse a la sala
                </Link>{' '}
                e introduzcan el código:
              </p>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-container/70 p-5 md:bg-surface-container-lowest md:p-8 lg:min-w-[26rem]">
              <div className="flex flex-col gap-1">
                <span className="font-display text-label-sm text-primary-fixed uppercase tracking-wider md:text-on-surface-variant">
                  Código de sala
                </span>
                <span
                  aria-label={`Código ${pin.split('').join(' ')}`}
                  className="font-display text-[2.25rem] leading-none min-[360px]:text-[2.5rem] font-extrabold tracking-tight whitespace-nowrap text-on-primary tabular-nums md:text-[4rem] md:text-primary"
                >
                  {formatPin(pin)}
                </span>
              </div>
              <button
                type="button"
                onClick={copyPin}
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-tertiary-fixed px-4 font-display text-label-lg text-on-tertiary-fixed shadow-[0_4px_0_0_var(--color-tertiary)] transition-all active:translate-y-1 active:shadow-none md:bg-primary-fixed md:text-on-primary-fixed md:shadow-none md:hover:bg-primary-fixed-dim"
              >
                <Icon name="content_copy" className="text-[20px]" />
                Copiar
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:flex-row md:items-center md:justify-between md:bg-surface-container md:p-6 md:shadow-none">
            <div className="flex items-center gap-3 md:gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-fixed text-on-primary-fixed md:hidden">
                <Icon name="groups" className="text-[24px]" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-4">
                <span
                  aria-live="polite"
                  className="font-display text-title-lg text-on-surface min-[400px]:text-headline-sm md:inline-flex md:items-center md:gap-2 md:rounded-full md:bg-primary-fixed md:px-5 md:py-2 md:text-title-lg md:text-on-primary-fixed"
                >
                  <Icon
                    name="groups"
                    className="hidden text-[22px] md:inline-block"
                  />
                  {players.length} estudiantes
                </span>
                <span className="font-body text-body-sm text-on-surface-variant md:text-body-md">
                  Listos para comenzar la partida
                </span>
              </div>
              <Badge
                variant="blue"
                className="hidden min-[360px]:inline-flex md:hidden"
              >
                En espera
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 md:flex md:flex-row-reverse">
              <Button
                size="md"
                onClick={startGame}
                className="order-first min-h-14 gap-2 bg-primary px-3 whitespace-nowrap shadow-[0_4px_0_0_#1b1b21] hover:bg-primary-container md:order-none md:px-8"
              >
                <Icon name="play_arrow" filled className="text-[22px]" />
                Iniciar juego
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={() => setCloseOpen(true)}
                className="min-h-14 gap-2 px-3 whitespace-nowrap md:px-6"
              >
                <Icon name="close" className="text-[22px]" />
                Cerrar sala
              </Button>
            </div>
          </section>

          <section
            aria-labelledby="players-heading"
            className="flex flex-col gap-3 md:rounded-xl md:bg-surface-container-low md:p-8"
          >
            <div className="flex items-center justify-between gap-2 px-1">
              <h2
                id="players-heading"
                className="font-display text-label-lg text-on-surface-variant uppercase md:sr-only"
              >
                Participantes unidos
              </h2>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
              {players.map((player, index) => (
                <li
                  key={player.id}
                  className={cn(
                    'relative flex min-h-12 min-w-0 items-center gap-3 rounded-lg bg-surface-container-lowest px-3 py-2 shadow-sm md:min-h-20 md:px-5',
                    !showAll &&
                      index >= MOBILE_VISIBLE_PLAYERS &&
                      'hidden md:flex',
                    joinedIds.has(player.id) &&
                      'ring-2 ring-tertiary-fixed-dim',
                  )}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: player.avatarColor }}
                    className="h-3 w-3 shrink-0 rounded-full md:hidden"
                  />
                  <PlayerAvatar
                    initials={player.nickname.charAt(0).toUpperCase()}
                    color={player.avatarColor}
                    className="hidden h-10 w-10 md:grid"
                  />
                  <span className="truncate font-display text-label-lg text-on-surface md:text-title-lg">
                    {player.nickname}
                  </span>
                  {joinedIds.has(player.id) ? (
                    <span className="absolute -top-2 right-2 rounded-full bg-tertiary-fixed px-2 font-display text-label-sm text-on-tertiary-fixed">
                      Nuevo
                    </span>
                  ) : null}
                </li>
              ))}
              {!showAll && hiddenCount > 0 ? (
                <li className="md:hidden">
                  <button
                    type="button"
                    onClick={() => setShowAll(true)}
                    className="flex min-h-12 w-full items-center justify-center rounded-lg bg-surface-container font-display text-label-lg text-on-surface-variant"
                  >
                    +{hiddenCount} estudiantes
                  </button>
                </li>
              ) : null}
            </ul>
          </section>
        </div>
      </main>

      <Toast message={toast} />

      <ConfirmDialog
        open={closeOpen}
        title="¿Cerrar la sala?"
        description="Los estudiantes que ya entraron verán que la sala se cerró. Podrás abrir una nueva cuando quieras."
        confirmLabel="Cerrar sala"
        icon="door_front"
        confirmVariant="danger"
        onConfirm={closeRoom}
        onClose={() => setCloseOpen(false)}
      />

      <HostFooter />
      <HostBottomNav active="cuestionarios" />
    </div>
  )
}
