import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PlayerAvatar } from '../../components/game/PlayerAvatar'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EditorStatus } from '../../components/quiz/EditorStatus'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { startQuestion, updateLiveRoom, useLiveRoom } from '../../data/liveRoom'
import { gamesApi } from '../../lib/api/games'
import { ApiError } from '../../lib/api/http'
import { GAME_STATUS } from '../../lib/api/types'
import { useGameInfo, useGameParticipants } from '../../lib/api/useGames'
import { avatarColorFor } from '../../lib/avatar'
import { cn } from '../../lib/cn'

const TOAST_DURATION_MS = 2600
const MOBILE_VISIBLE_PLAYERS = 15

function formatPin(pin: string) {
  return `${pin.slice(0, 3)} ${pin.slice(3)}`
}

export function TeacherLobbyPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const [toast, setToast] = useState<string | null>(null)
  const [closeOpen, setCloseOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [busy, setBusy] = useState<'start' | 'close' | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const { data: info, error: infoError } = useGameInfo(pin, true)
  const isLobby = info?.status === GAME_STATUS.lobby
  const { data: participants } = useGameParticipants(pin, isLobby)
  // Los que entran después de abrir la sala se marcan como “Nuevo”.
  const [initialIds, setInitialIds] = useState<Set<number> | null>(null)
  if (participants && initialIds === null) {
    setInitialIds(new Set(participants.map((item) => item.id)))
  }

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  // La partida ya empezó en el API (p. ej. otra pestaña): arranca el mock.
  useEffect(() => {
    if (info?.status === GAME_STATUS.running && room.phase === 'waiting') {
      startQuestion(pin, 0)
    }
  }, [info?.status, room.phase, pin])

  if (room.phase === 'question' || room.phase === 'leaderboard') {
    return <Navigate to={`/docente/salas/${pin}/en-vivo`} replace />
  }

  if (infoError instanceof ApiError && infoError.status === 404) {
    return (
      <EditorStatus
        kind="not-found"
        title="No encontramos esta sala"
        description="Puede que el código no sea correcto o que la sala se haya eliminado."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
      />
    )
  }
  if (!info) {
    return infoError ? (
      <EditorStatus
        kind="error"
        title="No pudimos cargar la sala"
        description="Revisa tu conexión. Reintentaremos automáticamente."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
      />
    ) : (
      <EditorStatus kind="loading" label="Cargando sala…" />
    )
  }

  const players = (participants ?? []).map((participant) => ({
    id: participant.id,
    nickname: participant.nickname,
    avatarColor: avatarColorFor(participant.id),
    isNew: initialIds ? !initialIds.has(participant.id) : false,
  }))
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

  async function startGame() {
    if (busy) return
    setBusy('start')
    try {
      await gamesApi.start(pin)
      startQuestion(pin, 0)
      navigate(`/docente/salas/${pin}/en-vivo`)
    } catch {
      setBusy(null)
      showToast('No se pudo iniciar la partida. Inténtalo de nuevo.')
    }
  }

  async function closeRoom() {
    if (busy) return
    setBusy('close')
    try {
      await gamesApi.close(pin)
    } catch (error) {
      // 409: ya estaba terminada; se cierra igual en local.
      if (!(error instanceof ApiError && error.status === 409)) {
        setBusy(null)
        setCloseOpen(false)
        showToast('No se pudo cerrar la sala. Inténtalo de nuevo.')
        return
      }
    }
    updateLiveRoom(pin, (current) => ({ ...current, phase: 'closed' }))
    sessionStorage.removeItem('mockTeacherRoom')
    navigate('/docente')
  }

  if (
    info.status === GAME_STATUS.finished ||
    room.phase === 'closed' ||
    room.phase === 'finished'
  ) {
    return (
      <div className="flex min-h-svh flex-col bg-surface">
        <TeacherHeader active="cuestionarios" />
        <main className="flex flex-1 items-center justify-center px-4 pt-16 pb-28 md:pb-0">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
            <Icon name="door_front" className="text-[40px] text-ink-primary" />
            <h1 className="font-display text-headline-sm text-on-surface">
              {room.phase === 'finished'
                ? 'Esta partida ya terminó'
                : 'Esta sala está cerrada'}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Inicia una sala nueva desde tus cuestionarios.
            </p>
            <Link
              to="/docente"
              className={buttonStyles({ size: 'md', className: 'mt-2 gap-2' })}
            >
              <Icon name="arrow_back" className="text-[20px]" />
              Volver a mis cuestionarios
            </Link>
          </div>
        </main>
        <TeacherFooter />
        <TeacherBottomNav active="cuestionarios" />
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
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
                {info.title}
              </h1>
              <p className="hidden font-body text-body-lg text-on-primary-muted md:block">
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
                <span className="font-display text-label-sm text-on-primary-muted uppercase tracking-wider md:text-on-surface-variant">
                  Código de sala
                </span>
                <span
                  aria-label={`Código ${pin.split('').join(' ')}`}
                  className="font-display text-[2.25rem] leading-none min-[360px]:text-[2.5rem] font-extrabold tracking-tight whitespace-nowrap text-on-primary tabular-nums md:text-[4rem] md:text-ink-primary"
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
                  {players.length === 1
                    ? '1 estudiante'
                    : `${players.length} estudiantes`}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant md:text-body-md">
                  {players.length > 0
                    ? 'Listos para comenzar la partida'
                    : 'Esperando a que entren estudiantes…'}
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
                onClick={() => void startGame()}
                disabled={players.length === 0 || busy !== null}
                aria-busy={busy === 'start'}
                className="order-first min-h-14 gap-2 px-3 whitespace-nowrap md:order-none md:px-8"
              >
                <Icon
                  name={busy === 'start' ? 'progress_activity' : 'play_arrow'}
                  filled={busy !== 'start'}
                  className={cn(
                    'text-[22px]',
                    busy === 'start' &&
                      'animate-spin motion-reduce:animate-none',
                  )}
                />
                {busy === 'start' ? 'Iniciando…' : 'Iniciar juego'}
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={() => setCloseOpen(true)}
                disabled={busy !== null}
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
            {players.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-10 text-center shadow-sm md:bg-surface-container-lowest">
                <Icon
                  name="hourglass_top"
                  className="text-[40px] text-ink-primary motion-safe:animate-pulse"
                />
                <p className="font-display text-title-lg text-on-surface">
                  Aún no ha entrado nadie
                </p>
                <p className="max-w-sm font-body text-body-sm text-on-surface-variant">
                  Comparte el código {formatPin(pin)}. Los estudiantes
                  aparecerán aquí en cuanto se unan.
                </p>
              </div>
            ) : null}
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
              {players.map((player, index) => (
                <li
                  key={player.id}
                  className={cn(
                    'relative flex min-h-12 min-w-0 items-center gap-3 rounded-lg bg-surface-container-lowest px-3 py-2 shadow-sm md:min-h-20 md:px-5',
                    !showAll &&
                      index >= MOBILE_VISIBLE_PLAYERS &&
                      'hidden md:flex',
                    player.isNew && 'ring-2 ring-tertiary-fixed-dim',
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
                  {player.isNew ? (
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
        onConfirm={() => void closeRoom()}
        onClose={() => setCloseOpen(false)}
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
