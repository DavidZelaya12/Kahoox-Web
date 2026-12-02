import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { StudentFooter } from '../../components/layout/StudentFooter'
import { StudentHeader } from '../../components/layout/StudentHeader'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { isJoinableRoom } from '../../data/liveRoom'
import { mockRoom } from '../../data/mockData'

function formatRoomCode(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 6)
  return digits.length > 3
    ? `${digits.slice(0, 3)} ${digits.slice(3)}`
    : digits
}

export function StudentJoinPage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [connectingPin, setConnectingPin] = useState<string | null>(null)
  const connecting = connectingPin !== null

  useEffect(() => {
    if (!connectingPin) return

    const timer = window.setTimeout(
      () => navigate(`/estudiante/sala/${connectingPin}/perfil`),
      700,
    )
    return () => window.clearTimeout(timer)
  }, [connectingPin, navigate])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (connecting) return

    const digits = code.replace(/\D/g, '')

    if (digits.length !== 6) {
      setError('Introduce los 6 dígitos del código.')
      inputRef.current?.focus()
      return
    }

    // Vale la sala del dataset o cualquier sala abierta en este navegador
    // (p. ej. un Modo Blitz lanzado en otra pestaña).
    if (digits !== mockRoom.pin && !isJoinableRoom(digits)) {
      setError('Ese código no coincide con ninguna sala activa.')
      inputRef.current?.focus()
      return
    }

    setError(null)
    setConnectingPin(digits)
  }

  function fillDemoCode() {
    if (connecting) return

    setCode(formatRoomCode(mockRoom.pin))
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <StudentHeader />

      <main className="flex flex-1 flex-col md:pt-16">
        <section className="relative flex flex-1 flex-col items-center overflow-hidden px-4 py-6 md:px-6 md:py-12 lg:px-12 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden md:block"
          >
            <div className="absolute top-12 left-10 h-64 w-64 rounded-full bg-primary-fixed/40 blur-3xl" />
            <div className="absolute right-12 bottom-8 h-72 w-72 rounded-full bg-secondary-fixed/50 blur-3xl" />
          </div>

          <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 md:max-w-xl md:gap-8">
            <div className="flex flex-col items-center gap-3 md:hidden">
              <div className="flex items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-on-primary shadow-md">
                  <Icon name="bolt" filled className="text-[24px]" />
                </span>
                <span className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-on-surface">
                  kahux
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed px-4 py-1 font-display text-label-sm font-bold tracking-wider text-on-primary-fixed uppercase">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
                En vivo
              </span>
            </div>

            <div className="flex w-full flex-col items-center rounded-xl bg-surface-container-lowest p-6 text-center shadow-xl md:p-8 lg:p-12">
              <div className="mb-6 hidden items-center gap-2 rounded-full bg-error-container px-4 py-1.5 text-on-error-container md:inline-flex">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-error opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-error" />
                </span>
                <span className="font-display text-label-sm font-bold tracking-widest uppercase">
                  En vivo
                </span>
              </div>

              <h1 className="font-display text-headline-md font-bold text-on-surface md:mb-3 md:text-display-lg md:font-extrabold">
                Unirse a la sala
              </h1>
              <p className="mt-2 max-w-md font-body text-body-md text-on-surface-variant md:mt-0 md:mb-8 md:text-body-lg">
                Escribe el código de 6 dígitos que aparece en la pantalla
              </p>

              <form
                className="mt-6 flex w-full flex-col gap-4 md:mt-0 md:gap-5"
                onSubmit={handleSubmit}
                aria-busy={connecting}
                noValidate
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="room-code"
                    className="text-center font-display text-label-md tracking-wide text-on-surface-variant uppercase md:sr-only"
                  >
                    Código de sala
                  </label>

                  <input
                    ref={inputRef}
                    id="room-code"
                    name="room-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={7}
                    placeholder="482 910"
                    aria-label="Código de sala"
                    aria-invalid={Boolean(error)}
                    aria-describedby="code-feedback"
                    disabled={connecting}
                    value={code}
                    onChange={(event) => {
                      setCode(formatRoomCode(event.target.value))
                      setError(null)
                    }}
                    className="h-20 w-full rounded-xl bg-surface-container-low px-4 text-center font-display text-display-lg-mobile font-extrabold tracking-widest text-on-surface transition-colors placeholder:text-outline-variant focus:bg-surface-container focus:outline-none focus-visible:outline-none disabled:opacity-70 md:text-display-lg md:tracking-[0.2em]"
                  />

                  <p
                    id="code-feedback"
                    role={error ? 'alert' : undefined}
                    className="min-h-5 text-center font-body text-body-sm text-error"
                  >
                    {error}
                  </p>
                </div>

                <Button
                  type="submit"
                  fullWidth
                  disabled={connecting}
                  className="h-14 gap-2 rounded-xl bg-primary shadow-md hover:bg-primary-container active:translate-y-0.5 active:shadow-sm disabled:opacity-100"
                >
                  <span>{connecting ? 'Entrando…' : 'Unirse'}</span>
                  <Icon
                    name={connecting ? 'progress_activity' : 'arrow_forward'}
                    className={
                      connecting
                        ? 'animate-spin text-[20px] motion-reduce:animate-none'
                        : 'text-[20px]'
                    }
                  />
                </Button>
              </form>
            </div>

            <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-surface-container-low px-4 py-2 md:w-auto md:justify-center md:rounded-full md:bg-surface-container-high md:px-5 md:py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <Icon
                  name="help"
                  className="text-primary md:hidden"
                />
                <span className="truncate font-body text-body-sm text-on-surface-variant">
                  ¿No ves el código? Pídelo a tu{' '}
                  <span className="md:hidden">profe</span>
                  <span className="hidden md:inline">docente</span>
                </span>
              </div>

              <span
                aria-hidden="true"
                className="hidden shrink-0 text-outline md:inline"
              >
                •
              </span>

              <button
                type="button"
                disabled={connecting}
                onClick={fillDemoCode}
                className="shrink-0 rounded-lg bg-secondary-fixed px-2 py-1 font-display text-label-sm font-bold text-on-secondary-fixed transition-transform active:translate-y-0.5 disabled:opacity-60 md:bg-transparent md:px-0 md:py-0 md:text-label-md md:text-primary md:hover:underline"
              >
                Probar {formatRoomCode(mockRoom.pin)}
              </button>
            </div>
          </div>
        </section>
      </main>

      <StudentFooter />
    </div>
  )
}
