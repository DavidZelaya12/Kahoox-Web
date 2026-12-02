import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { PasswordStrength } from '../../components/ui/PasswordStrength'
import { TextField } from '../../components/ui/TextField'
import { ApiError } from '../../lib/api/http'
import { useAuth } from '../../lib/auth/useAuth'
import { cn } from '../../lib/cn'

type FeedbackTone = 'error' | 'info' | 'success'

type Feedback = {
  tone: FeedbackTone
  message: string
}

type LegalDocument = 'terms' | 'privacy'

const feedbackStyles: Record<
  FeedbackTone,
  { container: string; icon: string }
> = {
  error: {
    container: 'bg-error-container text-on-error-container',
    icon: 'error',
  },
  info: {
    container: 'bg-primary-fixed text-on-primary-fixed',
    icon: 'info',
  },
  success: {
    container: 'bg-secondary-fixed text-on-secondary-fixed',
    icon: 'check_circle',
  },
}

export function TeacherSignupPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const bannerRef = useRef<HTMLDivElement>(null)

  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState(false)

  useEffect(() => {
    if (!feedback) return
    bannerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [feedback])

  useEffect(() => {
    if (!created) return

    const timer = window.setTimeout(() => navigate('/docente'), 1200)
    return () => window.clearTimeout(timer)
  }, [created, navigate])

  function clearFeedback() {
    setFeedback((current) =>
      current?.tone === 'success' ? current : null,
    )
  }

  function showLegalNotice(document: LegalDocument) {
    setFeedback({
      tone: 'info',
      message:
        document === 'terms'
          ? 'Términos y condiciones: documento de demostración. Al crear una cuenta aceptas usar kahux con fines educativos.'
          : 'Política de privacidad: documento de demostración. Tus datos se usan únicamente para esta experiencia.',
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (created || submitting) return

    const normalizedName = displayName.trim()
    const normalizedUsername = username.trim()

    if (normalizedName.length < 10) {
      setFeedback({
        tone: 'error',
        message: 'El nombre para mostrar debe tener al menos 10 caracteres.',
      })
      return
    }

    if (!normalizedUsername) {
      setFeedback({
        tone: 'error',
        message: 'Escribe un nombre de usuario.',
      })
      return
    }

    if (password.length < 8) {
      setFeedback({
        tone: 'error',
        message: 'La contraseña debe tener al menos 8 caracteres.',
      })
      return
    }

    if (password !== confirmPassword) {
      setFeedback({
        tone: 'error',
        message: 'Las contraseñas no coinciden.',
      })
      return
    }

    if (!termsAccepted) {
      setFeedback({
        tone: 'error',
        message:
          'Debes aceptar los términos y condiciones para continuar.',
      })
      return
    }

    setSubmitting(true)
    setFeedback(null)

    try {
      await register({
        username: normalizedUsername,
        display_name: normalizedName,
        password,
      })

      setFeedback({
        tone: 'success',
        message: 'Tu cuenta fue creada. Entrando a tu panel…',
      })
      setCreated(true)
    } catch (error) {
      setFeedback({
        tone: 'error',
        message:
          error instanceof ApiError
            ? error.status === 409
              ? 'Ese nombre de usuario ya está en uso. Prueba con otro.'
              : error.message
            : 'No pudimos conectar con el servidor. Intenta de nuevo.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader guest />

      <main className="flex flex-1 flex-col pt-16">
        <section className="relative flex flex-1 flex-col overflow-hidden px-4 py-4 md:px-6 md:py-8 lg:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block"
          >
            <svg
              className="absolute -top-12 -left-12 h-72 w-72 text-ink-primary/5"
              viewBox="0 0 200 200"
              fill="currentColor"
            >
              <polygon points="100,15 185,175 15,175" />
            </svg>
            <svg
              className="absolute top-24 -right-16 h-80 w-80 text-ink-secondary/5"
              viewBox="0 0 200 200"
              fill="currentColor"
            >
              <circle cx="100" cy="100" r="85" />
            </svg>
            <svg
              className="absolute -bottom-16 left-1/4 h-64 w-64 text-tertiary-fixed-dim/10"
              viewBox="0 0 200 200"
              fill="currentColor"
            >
              <rect
                x="35"
                y="35"
                width="130"
                height="130"
                rx="16"
                transform="rotate(22 100 100)"
              />
            </svg>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col gap-4 md:gap-0 md:py-8">
            <div className="flex flex-col gap-1 pt-1 md:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="purple" uppercase>
                  Portal docente
                </Badge>
                <Badge variant="amber">
                  <Icon name="bolt" filled className="text-[14px]" />
                  Acceso gratuito
                </Badge>
              </div>

              <h1 className="mt-1 font-display text-headline-lg-mobile font-extrabold text-on-surface">
                Crear cuenta de docente
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Prepara cuestionarios en vivo y conecta con tu clase en
                segundos.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl bg-surface-container-lowest p-4 shadow-[0_4px_0_0_#e4e1ea] md:p-8 md:shadow-xl">
              <div className="flex flex-col gap-4 md:gap-6">
                <div className="hidden flex-col items-start gap-2 md:flex">
                  <Badge variant="purple" uppercase className="px-4 py-1">
                    <Icon
                      name="school"
                      filled
                      className="text-[16px]"
                    />
                    Portal docente
                  </Badge>

                  <h1 className="font-display text-headline-lg font-extrabold text-on-surface">
                    Crear cuenta de docente
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Configura tu espacio para crear cuestionarios en vivo y
                    seguir el progreso de tu clase.
                  </p>
                </div>

                {feedback ? (
                  <div
                    ref={bannerRef}
                    role={feedback.tone === 'error' ? 'alert' : 'status'}
                    className={cn(
                      'flex items-start gap-2.5 rounded-lg px-4 py-3',
                      feedbackStyles[feedback.tone].container,
                    )}
                  >
                    <Icon
                      name={feedbackStyles[feedback.tone].icon}
                      filled={feedback.tone === 'success'}
                      className="mt-0.5 text-[20px]"
                    />
                    <p className="min-w-0 flex-1 font-body text-body-sm">
                      {feedback.message}
                    </p>
                    {feedback.tone !== 'success' ? (
                      <button
                        type="button"
                        aria-label="Cerrar aviso"
                        onClick={() => setFeedback(null)}
                        className="shrink-0 rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100"
                      >
                        <Icon name="close" className="text-[18px]" />
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <form
                  className="flex flex-col gap-4"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <TextField
                    label="Nombre para mostrar"
                    type="text"
                    name="displayName"
                    autoComplete="name"
                    placeholder="Ej. Laura Martínez"
                    icon="person"
                    value={displayName}
                    maxLength={200}
                    onChange={(event) => {
                      setDisplayName(event.target.value)
                      clearFeedback()
                    }}
                    required
                  />

                  <TextField
                    label="Usuario"
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="laura.martinez"
                    icon="account_circle"
                    value={username}
                    maxLength={80}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      clearFeedback()
                    }}
                    required
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <TextField
                        label="Contraseña"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        autoComplete="new-password"
                        placeholder="Mínimo 8 caracteres"
                        icon="lock"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value)
                          clearFeedback()
                        }}
                        required
                        trailing={
                          <button
                            type="button"
                            aria-label={
                              showPassword
                                ? 'Ocultar contraseña'
                                : 'Mostrar contraseña'
                            }
                            aria-pressed={showPassword}
                            onClick={() =>
                              setShowPassword((visible) => !visible)
                            }
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface md:hover:bg-transparent"
                          >
                            <Icon
                              name={
                                showPassword
                                  ? 'visibility_off'
                                  : 'visibility'
                              }
                              className="text-[20px]"
                            />
                          </button>
                        }
                      />

                      <PasswordStrength
                        password={password}
                        className="mt-1 md:hidden"
                      />
                    </div>

                    <TextField
                      label="Confirmar contraseña"
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      autoComplete="new-password"
                      placeholder="Repite tu contraseña"
                      icon="lock_reset"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value)
                        clearFeedback()
                      }}
                      required
                      trailing={
                        <button
                          type="button"
                          aria-label={
                            showConfirmPassword
                              ? 'Ocultar confirmación'
                              : 'Mostrar confirmación'
                          }
                          aria-pressed={showConfirmPassword}
                          onClick={() =>
                            setShowConfirmPassword((visible) => !visible)
                          }
                          className="hidden h-8 w-8 shrink-0 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface md:grid"
                        >
                          <Icon
                            name={
                              showConfirmPassword
                                ? 'visibility_off'
                                : 'visibility'
                            }
                            className="text-[20px]"
                          />
                        </button>
                      }
                    />
                  </div>

                  <PasswordStrength
                    password={password}
                    variant="panel"
                    className="hidden md:flex"
                  />

                  <label className="flex cursor-pointer select-none items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      name="terms"
                      checked={termsAccepted}
                      onChange={(event) => {
                        setTermsAccepted(event.target.checked)
                        clearFeedback()
                      }}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-container',
                        termsAccepted
                          ? 'bg-primary'
                          : 'bg-surface-container-high',
                      )}
                    >
                      {termsAccepted ? (
                        <Icon
                          name="check"
                          className="text-[18px] text-on-primary"
                        />
                      ) : null}
                    </span>
                    <span className="font-body text-body-sm leading-snug text-on-surface-variant">
                      Acepto los{' '}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          showLegalNotice('terms')
                        }}
                        className="font-display text-label-md font-bold text-ink-primary underline underline-offset-2 transition-colors hover:text-ink-primary-hover md:no-underline md:hover:underline"
                      >
                        términos y condiciones
                      </button>{' '}
                      y la{' '}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault()
                          event.stopPropagation()
                          showLegalNotice('privacy')
                        }}
                        className="font-display text-label-md font-bold text-ink-primary underline underline-offset-2 transition-colors hover:text-ink-primary-hover md:no-underline md:hover:underline"
                      >
                        política de privacidad
                      </button>{' '}
                      de kahux.
                    </span>
                  </label>

                  <Button
                    type="submit"
                    fullWidth
                    disabled={created || submitting}
                    aria-busy={submitting}
                    className="mt-1 h-14 gap-2"
                  >
                    <span>
                      {created
                        ? 'Cuenta creada'
                        : submitting
                          ? 'Creando cuenta…'
                          : 'Crear cuenta'}
                    </span>
                    <Icon
                      name={
                        created
                          ? 'check'
                          : submitting
                            ? 'progress_activity'
                            : 'arrow_forward'
                      }
                      className={cn(
                        'text-[20px]',
                        submitting &&
                          'animate-spin motion-reduce:animate-none',
                      )}
                    />
                  </Button>
                </form>
              </div>

              <div className="-mx-8 -mb-8 mt-6 hidden rounded-b-xl bg-surface-container-low/60 px-8 py-4 text-center md:block">
                <p className="font-body text-body-md text-on-surface-variant">
                  ¿Ya tienes cuenta?{' '}
                  <Link
                    to="/docente/login"
                    className="font-display text-label-lg text-ink-primary transition-colors hover:text-ink-primary-hover hover:underline"
                  >
                    Inicia sesión
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1 py-4 md:hidden">
              <span className="font-body text-body-md text-on-surface-variant">
                ¿Ya tienes cuenta?
              </span>
              <Link
                to="/docente/login"
                className="font-display text-label-lg text-ink-primary transition-colors hover:text-ink-primary-hover hover:underline"
              >
                Inicia sesión
              </Link>
            </div>
          </div>
        </section>
      </main>

      <TeacherFooter />
    </div>
  )
}
