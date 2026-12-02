import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { TeacherLoginState } from '../../components/auth/RequireTeacher'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { TextField } from '../../components/ui/TextField'
import { ApiError } from '../../lib/api/http'
import { useAuth } from '../../lib/auth/useAuth'
import { cn } from '../../lib/cn'

type Feedback = {
  tone: 'error' | 'info'
  message: string
}

export function TeacherLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as TeacherLoginState | null)?.from ?? '/docente'
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const normalizedUsername = username.trim()

    if (!normalizedUsername || !password) {
      setFeedback({
        tone: 'error',
        message: 'Por favor, completa tu usuario y contraseña.',
      })
      return
    }

    setSubmitting(true)
    setFeedback(null)

    try {
      await login({ username: normalizedUsername, password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFeedback({
        tone: 'error',
        message:
          error instanceof ApiError && error.status === 401
            ? 'Usuario o contraseña incorrectos.'
            : error instanceof ApiError
              ? error.message
              : 'No pudimos conectar con el servidor. Intenta de nuevo.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  function handleForgotPassword() {
    if (!username.trim()) {
      setFeedback({
        tone: 'info',
        message:
          'Escribe tu usuario para enviarte el enlace de recuperación.',
      })
      return
    }

    setFeedback({
      tone: 'info',
      message:
        'Si el usuario está registrado, recibirás un enlace para restablecer tu contraseña.',
    })
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader guest />

      <main className="flex flex-1 flex-col pt-16">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 md:px-6 md:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-md md:py-8">
            <section
              aria-labelledby="auth-heading"
              className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-lg md:p-8 md:shadow-xl"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-primary-fixed/60 md:hidden"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-tertiary-fixed/50 md:hidden"
              />

              <div className="relative z-10 flex flex-col gap-6">
                <div className="flex flex-col items-center gap-2 text-center">
                  <Badge
                    variant="purple"
                    uppercase
                    className="px-4 py-1"
                  >
                    <Icon
                      name="school"
                      filled
                      className="text-[16px] md:hidden"
                    />
                    Portal docente
                  </Badge>

                  <div
                    aria-hidden="true"
                    className="my-1 flex items-center justify-center gap-2 md:hidden"
                  >
                    <span className="inline-block h-3 w-3 rotate-12 rounded-sm bg-error" />
                    <span className="inline-block h-3 w-3 rounded-full bg-secondary" />
                    <span className="inline-block h-3 w-3 -rotate-12 rounded-sm bg-tertiary-fixed-dim" />
                    <span className="inline-block h-3 w-3 rounded-full bg-primary" />
                  </div>

                  <h1
                    id="auth-heading"
                    className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:text-headline-md"
                  >
                    Bienvenido de nuevo
                  </h1>

                  <p className="font-body text-body-sm text-on-surface-variant">
                    <span className="md:hidden">
                      Inicia sesión para lanzar tus cuestionarios en vivo
                    </span>
                    <span className="hidden md:inline">
                      Ingresa a tu cuenta para gestionar tus cuestionarios en
                      vivo.
                    </span>
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Modo de autenticación"
                  className="hidden w-full grid-cols-2 gap-1 rounded-lg bg-surface-container p-1 md:grid"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected="true"
                    className="w-full rounded-lg bg-primary px-4 py-2.5 font-display text-label-md text-on-primary shadow-sm transition-all"
                  >
                    Iniciar sesión
                  </button>
                  <Link
                    to="/docente/registro"
                    role="tab"
                    aria-selected={false}
                    className="w-full rounded-lg px-4 py-2.5 text-center font-display text-label-md text-on-surface-variant transition-all hover:text-on-surface"
                  >
                    Crear cuenta
                  </Link>
                </div>

                <form
                  className="flex flex-col gap-4"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <TextField
                    label="Usuario"
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="tu.usuario"
                    icon="person"
                    value={username}
                    maxLength={80}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      setFeedback(null)
                    }}
                    required
                    aria-invalid={feedback?.tone === 'error'}
                  />

                  <TextField
                    label="Contraseña"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    icon="lock"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setFeedback(null)
                    }}
                    required
                    aria-invalid={feedback?.tone === 'error'}
                    labelAction={
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="font-display text-label-sm text-ink-primary transition-colors hover:text-ink-primary-hover"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    }
                    trailing={
                      <button
                        type="button"
                        aria-label={
                          showPassword
                            ? 'Ocultar contraseña'
                            : 'Mostrar contraseña'
                        }
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((visible) => !visible)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface md:hover:bg-transparent"
                      >
                        <Icon
                          name={showPassword ? 'visibility_off' : 'visibility'}
                          className="text-[20px]"
                        />
                      </button>
                    }
                  />

                  {feedback ? (
                    <div
                      role={feedback.tone === 'error' ? 'alert' : 'status'}
                      className={cn(
                        'flex items-start gap-2 rounded-lg px-3.5 py-2.5 font-body text-body-sm',
                        feedback.tone === 'error'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-secondary-fixed text-on-secondary-fixed',
                      )}
                    >
                      <Icon
                        name={feedback.tone === 'error' ? 'error' : 'info'}
                        className="mt-px text-[18px]"
                      />
                      <span>{feedback.message}</span>
                    </div>
                  ) : null}

                  <Button
                    type="submit"
                    fullWidth
                    disabled={submitting}
                    aria-busy={submitting}
                    className="mt-1 h-14 gap-2"
                  >
                    <span>{submitting ? 'Ingresando…' : 'Iniciar sesión'}</span>
                    <Icon
                      name={submitting ? 'progress_activity' : 'arrow_forward'}
                      className={cn(
                        'text-[20px]',
                        submitting &&
                          'animate-spin motion-reduce:animate-none',
                      )}
                    />
                  </Button>
                </form>

                <div className="flex flex-wrap items-center justify-center gap-1 pt-1 text-center">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    ¿No tienes cuenta?
                  </span>
                  <Link
                    to="/docente/registro"
                    className="font-display text-label-md text-ink-primary underline-offset-4 transition-colors hover:text-ink-primary-hover hover:underline"
                  >
                    Crear cuenta
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <TeacherFooter />
    </div>
  )
}
