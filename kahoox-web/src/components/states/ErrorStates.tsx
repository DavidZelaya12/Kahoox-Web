import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { buttonStyles } from '../ui/buttonStyles'
import { Icon } from '../ui/Icon'

type Tone = 'error' | 'neutral' | 'amber' | 'blue'

const toneStyles: Record<
  Tone,
  { tile: string; eyebrow: string; badge: string; blob: string }
> = {
  error: {
    tile: 'bg-error-container text-on-error-container',
    eyebrow: 'text-ink-error',
    badge: 'bg-error-container text-on-error-container',
    blob: 'bg-error-container/50',
  },
  neutral: {
    tile: 'bg-surface-container-high text-on-surface',
    eyebrow: 'text-on-surface-variant',
    badge: 'bg-surface-container-high text-on-surface-variant',
    blob: 'bg-surface-container-high/70',
  },
  amber: {
    tile: 'bg-tertiary-fixed text-on-tertiary-fixed',
    eyebrow: 'text-ink-tertiary',
    badge: 'bg-tertiary-fixed text-on-tertiary-fixed',
    blob: 'bg-tertiary-fixed/60',
  },
  blue: {
    tile: 'bg-secondary-fixed text-on-secondary-fixed',
    eyebrow: 'text-ink-secondary',
    badge: 'bg-secondary-fixed text-on-secondary-fixed',
    blob: 'bg-secondary-fixed/60',
  },
}

type StateCardProps = {
  tone: Tone
  icon: string
  eyebrow: string
  title: string
  badge: string
  role?: 'alert' | 'status'
  children: ReactNode
  footer?: ReactNode
  className?: string
}

function StateCard({
  tone,
  icon,
  eyebrow,
  title,
  badge,
  role = 'alert',
  children,
  footer,
  className,
}: StateCardProps) {
  const style = toneStyles[tone]

  return (
    <section
      role={role}
      className={cn(
        'relative flex flex-col gap-5 overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-md md:p-8',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-12 -right-12 hidden h-36 w-36 rounded-full md:block',
          style.blob,
        )}
      />
      <div className="relative flex items-start gap-4">
        <span
          className={cn(
            'grid h-14 w-14 shrink-0 place-items-center rounded-lg',
            style.tile,
          )}
        >
          <Icon name={icon} className="text-[28px]" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span
              className={cn(
                'font-display text-label-sm uppercase',
                style.eyebrow,
              )}
            >
              {eyebrow}
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 font-display text-label-sm sm:hidden',
                style.badge,
              )}
            >
              {badge}
            </span>
          </span>
          <h2 className="font-display text-headline-sm text-on-surface md:text-headline-md">
            {title}
          </h2>
        </div>
        <span
          className={cn(
            'hidden shrink-0 rounded-full px-3 py-1 font-display text-label-sm sm:inline-flex',
            style.badge,
          )}
        >
          {badge}
        </span>
      </div>
      <div className="relative flex flex-1 flex-col gap-4">{children}</div>
      {footer ? (
        <div className="relative flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between [&>a]:w-full sm:[&>a]:w-auto [&>button]:w-full sm:[&>button]:w-auto">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

export function PinErrorState({ pin }: { pin: string }) {
  return (
    <StateCard
      tone="error"
      icon="pin"
      eyebrow="Error de acceso"
      title="Código de sala inválido"
      badge="PIN no encontrado"
      footer={
        <>
          <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
            <Icon name="error" className="text-[18px] text-ink-error" />
            Intento fallido
          </span>
          <Link
            to="/estudiante/unirse"
            className={buttonStyles({
              size: 'md',
              className: 'gap-2 bg-primary hover:bg-primary-container',
            })}
          >
            <Icon name="edit" className="text-[20px]" />
            Corregir PIN
          </Link>
        </>
      }
    >
      <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-4 py-6 text-center">
        <span className="font-display text-label-sm text-on-surface-variant uppercase">
          PIN ingresado
        </span>
        <span className="font-display text-display-lg-mobile font-extrabold text-ink-error tabular-nums md:text-display-lg">
          {pin.slice(0, 3)} {pin.slice(3)}
        </span>
        <span className="font-body text-body-sm text-on-surface-variant">
          No encontramos una partida activa. Verifica los 6 dígitos en la
          pantalla del profesor.
        </span>
      </div>
    </StateCard>
  )
}

export function RoomClosedState() {
  return (
    <StateCard
      tone="neutral"
      icon="lock"
      eyebrow="Sesión finalizada"
      title="Esta sala ya fue cerrada"
      badge="Cerrada"
      footer={
        <>
          <span className="font-body text-body-sm text-on-surface-variant">
            Código de sesión expirado
          </span>
          <Link
            to="/"
            className={buttonStyles({
              size: 'md',
              className: 'gap-2 bg-primary hover:bg-primary-container',
            })}
          >
            <Icon name="home" className="text-[20px]" />
            Ir al inicio
          </Link>
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-xl bg-surface-container-low px-5 py-5">
        <Icon
          name="inventory_2"
          className="text-[32px] text-on-surface-variant"
        />
        <div className="flex flex-col gap-1">
          <span className="font-display text-title-lg text-on-surface">
            El profesor terminó la partida.
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Ya no es posible unirse ni enviar respuestas. Pide un código nuevo
            si la clase continúa.
          </span>
        </div>
      </div>
    </StateCard>
  )
}

export function TimeoutState({ questionLabel }: { questionLabel: string }) {
  return (
    <StateCard
      tone="amber"
      icon="timer_off"
      eyebrow={questionLabel}
      title="Tiempo agotado"
      badge="0 s"
      role="status"
      footer={
        <>
          <span className="inline-flex items-center gap-2 font-display text-label-md text-on-surface">
            <span className="h-2.5 w-2.5 rounded-full bg-tertiary-fixed-dim" />
            Sincronizado con la sala
          </span>
          <span className="font-display text-label-sm text-on-surface-variant uppercase">
            Sin acción requerida
          </span>
        </>
      }
    >
      <p className="font-body text-body-md text-on-surface-variant">
        Tu respuesta no se registró porque el reloj llegó a cero. ¡Prepárate
        para la siguiente pregunta!
      </p>
      <div className="flex items-center gap-4 rounded-xl bg-surface-container-low px-5 py-4">
        <Icon
          name="hourglass_top"
          filled
          className="text-[26px] text-ink-primary motion-safe:animate-pulse"
        />
        <span className="font-display text-label-lg text-on-surface">
          Esperando al profesor para continuar…
        </span>
      </div>
    </StateCard>
  )
}

type ConnectionStatus = 'lost' | 'retrying' | 'restored'

type ConnectionLostStateProps = {
  variant?: 'card' | 'banner'
  online?: boolean
}

const RETRY_MS = 1600

export function ConnectionLostState({
  variant = 'card',
  online = true,
}: ConnectionLostStateProps) {
  const [status, setStatus] = useState<ConnectionStatus>('lost')
  const [attempt, setAttempt] = useState(0)
  const retryButton = useRef<HTMLButtonElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function retry() {
    setStatus('retrying')
    setAttempt((value) => value + 1)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (online && navigator.onLine) {
        setStatus('restored')
      } else {
        setStatus('lost')
        retryButton.current?.focus()
      }
    }, RETRY_MS)
  }

  const progress = status === 'restored' ? 100 : status === 'retrying' ? 85 : 65

  if (variant === 'banner') {
    return (
      <div
        role="alert"
        className="mx-auto mb-4 flex w-full max-w-3xl flex-col gap-3 rounded-xl bg-error-container px-4 py-3 text-on-error-container sm:flex-row sm:items-center"
      >
        <span className="flex flex-1 items-center gap-2 font-display text-label-md">
          <Icon name="wifi_off" className="text-[20px]" />
          {status === 'retrying'
            ? 'Reconectando…'
            : 'Conexión perdida. Tu puntuación está a salvo.'}
        </span>
        <button
          ref={retryButton}
          type="button"
          onClick={retry}
          disabled={status === 'retrying'}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-surface-container-lowest px-4 font-display text-label-md text-ink-error disabled:opacity-60"
        >
          <Icon name="refresh" className="text-[18px]" />
          Reintentar ahora
        </button>
      </div>
    )
  }

  const restored = status === 'restored'

  return (
    <StateCard
      tone={restored ? 'blue' : 'error'}
      icon={restored ? 'wifi' : 'wifi_off'}
      eyebrow="Red"
      title={
        restored ? 'Conexión restablecida' : 'Conexión perdida. Reconectando…'
      }
      badge={
        restored
          ? 'En línea'
          : status === 'retrying'
            ? 'Intentando'
            : 'Sin conexión'
      }
      className={cn(
        !restored && 'bg-error-container/40 md:bg-surface-container-lowest',
      )}
      footer={
        <>
          <span className="font-body text-body-sm text-on-surface-variant">
            {attempt > 0 ? `Intentos: ${attempt}` : 'Latencia alta detectada'}
          </span>
          {restored ? (
            <button
              type="button"
              onClick={() => {
                setStatus('lost')
                setAttempt(0)
              }}
              className={buttonStyles({
                variant: 'neutral',
                size: 'md',
                className: 'gap-2',
              })}
            >
              <Icon name="replay" className="text-[20px]" />
              Repetir demo
            </button>
          ) : (
            <button
              ref={retryButton}
              type="button"
              onClick={retry}
              disabled={status === 'retrying'}
              className={buttonStyles({
                variant: 'blue',
                size: 'md',
                className: 'gap-2',
              })}
            >
              <Icon
                name={status === 'retrying' ? 'progress_activity' : 'refresh'}
                className={cn(
                  'text-[20px]',
                  status === 'retrying' && 'motion-safe:animate-spin',
                )}
              />
              {status === 'retrying' ? 'Reintentando…' : 'Reintentar ahora'}
            </button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-3 rounded-xl bg-surface-container-low px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-label-lg text-on-surface">
            {restored
              ? 'Sesión en vivo restablecida'
              : 'Restableciendo sesión en vivo'}
          </span>
          <span className="font-display text-label-md text-ink-secondary tabular-nums">
            {progress}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progreso de reconexión"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2.5 overflow-hidden rounded-full bg-surface-container-high"
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-700',
              restored ? 'bg-success' : 'bg-secondary',
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">
          {restored
            ? 'Todo listo. Tus respuestas guardadas ya se enviaron.'
            : 'No cierres esta ventana; tus respuestas guardadas se enviarán al volver.'}
        </span>
      </div>
    </StateCard>
  )
}
