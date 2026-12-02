import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import { PasswordStrength } from '../../components/ui/PasswordStrength'
import { TextField } from '../../components/ui/TextField'
import { Toast } from '../../components/ui/Toast'
import type { UserOut } from '../../lib/api/types'
import { useAuth } from '../../lib/auth/useAuth'
import { cn } from '../../lib/cn'

type Field =
  | 'displayName'
  | 'institution'
  | 'currentPassword'
  | 'newPassword'
  | 'confirmPassword'

type FieldErrors = Partial<Record<Field, string>>

type FeedbackTone = 'error' | 'info' | 'success'

type Feedback = {
  tone: FeedbackTone
  message: string
}

type LocalProfile = {
  userId: number | null
  displayName: string
  institution: string
}

const PROFILE_STORAGE_KEY = 'mockTeacherProfile'
const SAVE_DELAY_MS = 600
const TOAST_DURATION_MS = 2600

const fieldIds: Record<Field, string> = {
  displayName: 'account-display-name',
  institution: 'account-institution',
  currentPassword: 'account-current-password',
  newPassword: 'account-new-password',
  confirmPassword: 'account-confirm-password',
}

const fieldOrder: Field[] = [
  'displayName',
  'institution',
  'currentPassword',
  'newPassword',
  'confirmPassword',
]

const feedbackStyles: Record<
  FeedbackTone,
  { container: string; icon: string }
> = {
  error: {
    container: 'bg-error-container text-on-error-container',
    icon: 'error',
  },
  info: {
    container: 'bg-secondary-fixed text-on-secondary-fixed',
    icon: 'info',
  },
  success: {
    container: 'bg-primary-fixed text-on-primary-fixed',
    icon: 'check_circle',
  },
}

function readStoredProfile(user: UserOut | null): LocalProfile {
  const fallback: LocalProfile = {
    userId: user?.id ?? null,
    displayName: user?.display_name ?? '',
    institution: '',
  }

  try {
    const stored = sessionStorage.getItem(PROFILE_STORAGE_KEY)
    if (!stored) return fallback

    const parsed = JSON.parse(stored) as Partial<LocalProfile>
    if (parsed.userId !== fallback.userId) return fallback

    return {
      userId: fallback.userId,
      displayName: parsed.displayName || fallback.displayName,
      institution: parsed.institution ?? fallback.institution,
    }
  } catch {
    return fallback
  }
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

type PasswordToggleProps = {
  visible: boolean
  label: string
  onToggle: () => void
}

function PasswordToggle({ visible, label, onToggle }: PasswordToggleProps) {
  return (
    <button
      type="button"
      aria-label={visible ? `Ocultar ${label}` : `Mostrar ${label}`}
      aria-pressed={visible}
      onClick={onToggle}
      className="-mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
    >
      <Icon
        name={visible ? 'visibility_off' : 'visibility'}
        className="text-[20px]"
      />
    </button>
  )
}

export function TeacherAccountPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState<LocalProfile>(() =>
    readStoredProfile(user),
  )
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [institution, setInstitution] = useState(profile.institution)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visiblePasswords, setVisiblePasswords] = useState<
    Partial<Record<Field, boolean>>
  >({})
  const [errors, setErrors] = useState<FieldErrors>({})
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const saveTimer = useRef<number | undefined>(undefined)
  const toastTimer = useRef<number | undefined>(undefined)
  const username = user?.username ?? ''

  useEffect(
    () => () => {
      window.clearTimeout(saveTimer.current)
      window.clearTimeout(toastTimer.current)
    },
    [],
  )

  function updateField(
    field: Field,
    value: string,
    setter: (v: string) => void,
  ) {
    setter(value)
    setFeedback(null)
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[field]
        return next
      })
    }
  }

  function togglePassword(field: Field) {
    setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }))
  }

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {}
    const trimmedName = displayName.trim()

    if (!trimmedName) {
      nextErrors.displayName = 'Escribe tu nombre para mostrar.'
    } else if (trimmedName.length < 10) {
      nextErrors.displayName =
        'El nombre debe tener al menos 10 caracteres.'
    }

    if (!institution.trim()) {
      nextErrors.institution = 'Escribe el nombre de tu centro educativo.'
    }

    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || confirmPassword,
    )

    if (wantsPasswordChange) {
      if (!currentPassword) {
        nextErrors.currentPassword = 'Escribe tu contraseña actual.'
      } else if (currentPassword.length < 6) {
        nextErrors.currentPassword = 'La contraseña actual no es correcta.'
      }

      if (newPassword.length < 8) {
        nextErrors.newPassword =
          'La nueva contraseña debe tener al menos 8 caracteres.'
      } else if (newPassword === currentPassword) {
        nextErrors.newPassword =
          'La nueva contraseña debe ser distinta a la actual.'
      }

      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Repite la nueva contraseña.'
      } else if (confirmPassword !== newPassword) {
        nextErrors.confirmPassword = 'Las contraseñas no coinciden.'
      }
    }

    return nextErrors
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const nextErrors = validate()
    setErrors(nextErrors)

    const firstInvalid = fieldOrder.find((field) => nextErrors[field])
    if (firstInvalid) {
      setFeedback({ tone: 'error', message: 'Revisa los campos marcados.' })
      document.getElementById(fieldIds[firstInvalid])?.focus()
      return
    }

    const updatedProfile: LocalProfile = {
      userId: user?.id ?? null,
      displayName: displayName.trim(),
      institution: institution.trim(),
    }
    const profileChanged =
      updatedProfile.displayName !== profile.displayName ||
      updatedProfile.institution !== profile.institution
    const passwordChanged = Boolean(newPassword)

    if (!profileChanged && !passwordChanged) {
      setFeedback({ tone: 'info', message: 'No hay cambios para guardar.' })
      return
    }

    setSaving(true)
    setFeedback(null)
    saveTimer.current = window.setTimeout(() => {
      sessionStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(updatedProfile),
      )
      setProfile(updatedProfile)
      setDisplayName(updatedProfile.displayName)
      setInstitution(updatedProfile.institution)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setVisiblePasswords({})
      setSaving(false)
      setFeedback({
        tone: 'success',
        message:
          profileChanged && passwordChanged
            ? 'Datos personales y contraseña actualizados.'
            : profileChanged
              ? 'Datos personales actualizados.'
              : 'Contraseña actualizada.',
      })
      setToast('¡Cambios guardados con éxito!')
      window.clearTimeout(toastTimer.current)
      toastTimer.current = window.setTimeout(
        () => setToast(null),
        TOAST_DURATION_MS,
      )
    }, SAVE_DELAY_MS)
  }

  async function handleLogout() {
    await logout()
    sessionStorage.removeItem(PROFILE_STORAGE_KEY)
    sessionStorage.removeItem('mockTeacherRoom')
    navigate('/')
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuenta" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 md:px-6 md:py-8 lg:px-8 lg:py-10">
          <h1 className="sr-only">Mi cuenta</h1>

          <div className="grid grid-cols-1 items-start gap-4 md:gap-8 lg:grid-cols-12">
            <section
              aria-labelledby="profile-name"
              className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-sm md:gap-6 md:p-8 lg:col-span-4"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-primary-fixed/60 to-transparent md:hidden"
              />

              <div className="relative flex flex-col items-center gap-4 text-center md:flex-row md:gap-6 md:text-left">
                <div className="relative shrink-0">
                  <div
                    aria-hidden="true"
                    className="grid h-20 w-20 place-items-center rounded-full bg-primary font-display text-headline-lg-mobile text-on-primary shadow-md md:rounded-xl md:text-headline-lg"
                  >
                    {getInitials(profile.displayName)}
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -bottom-1 grid h-7 w-7 place-items-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed shadow-sm md:hidden"
                  >
                    <Icon name="verified" filled className="text-[16px]" />
                  </span>
                </div>

                <div className="flex w-full min-w-0 flex-col items-center gap-1 md:items-start">
                  <h2
                    id="profile-name"
                    className="max-w-full truncate font-display text-headline-sm text-on-surface"
                  >
                    {profile.displayName}
                  </h2>
                  <p className="hidden max-w-full truncate font-body text-body-sm text-on-surface-variant md:block">
                    @{username}
                  </p>
                  <Badge variant="purple" className="md:order-first">
                    <Icon
                      name="school"
                      filled
                      className="text-[14px] md:hidden"
                    />
                    Docente
                  </Badge>
                </div>
              </div>

              <Button
                variant="danger"
                size="md"
                fullWidth
                onClick={() => setLogoutOpen(true)}
                className="relative gap-2 text-label-lg shadow-[0_4px_0_0_var(--color-on-error-container)] active:translate-y-1 md:shadow-sm md:hover:bg-error md:hover:text-on-error"
              >
                <Icon name="logout" className="text-[20px]" />
                Cerrar sesión
              </Button>
            </section>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4 md:gap-8 lg:col-span-8"
            >
              <section
                aria-labelledby="personal-heading"
                className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-sm md:gap-6 md:p-8"
              >
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1">
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary-fixed text-on-secondary-fixed md:hidden"
                  >
                    <Icon name="badge" filled className="text-[20px]" />
                  </span>
                  <span className="hidden font-display text-label-sm text-ink-primary uppercase md:block">
                    01 / Perfil
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="personal-heading"
                      className="font-display text-title-lg text-on-surface md:text-headline-md"
                    >
                      Datos personales
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant md:hidden">
                      Información visible en tus cuestionarios
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                  <TextField
                    id={fieldIds.displayName}
                    label="Nombre para mostrar"
                    name="displayName"
                    autoComplete="name"
                    value={displayName}
                    maxLength={200}
                    error={errors.displayName}
                    onChange={(event) =>
                      updateField(
                        'displayName',
                        event.target.value,
                        setDisplayName,
                      )
                    }
                  />
                  <TextField
                    id="account-username"
                    label="Usuario"
                    name="username"
                    autoComplete="username"
                    value={username}
                    readOnly
                    icon="account_circle"
                    labelAction={
                      <span className="font-body text-body-sm text-on-surface-variant">
                        No editable
                      </span>
                    }
                    containerClassName="opacity-80"
                  />
                  <div className="md:col-span-2">
                    <TextField
                      id={fieldIds.institution}
                      label="Centro educativo"
                      name="institution"
                      autoComplete="organization"
                      value={institution}
                      error={errors.institution}
                      onChange={(event) =>
                        updateField(
                          'institution',
                          event.target.value,
                          setInstitution,
                        )
                      }
                    />
                  </div>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  El perfil y la contraseña se guardan localmente hasta que la
                  API exponga los endpoints de actualización.
                </p>
              </section>

              <section
                aria-labelledby="security-heading"
                className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-sm md:gap-6 md:p-8"
              >
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1">
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-tertiary-fixed text-on-tertiary-fixed md:hidden"
                  >
                    <Icon name="lock" filled className="text-[20px]" />
                  </span>
                  <span className="hidden font-display text-label-sm text-ink-primary uppercase md:block">
                    02 / Seguridad
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="security-heading"
                      className="font-display text-title-lg text-on-surface md:text-headline-md"
                    >
                      Cambiar contraseña
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant md:hidden">
                      Mantén tu cuenta docente segura
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 md:gap-6">
                  <TextField
                    id={fieldIds.currentPassword}
                    label="Contraseña actual"
                    type={
                      visiblePasswords.currentPassword ? 'text' : 'password'
                    }
                    name="currentPassword"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={currentPassword}
                    error={errors.currentPassword}
                    onChange={(event) =>
                      updateField(
                        'currentPassword',
                        event.target.value,
                        setCurrentPassword,
                      )
                    }
                    trailing={
                      <PasswordToggle
                        visible={Boolean(visiblePasswords.currentPassword)}
                        label="contraseña actual"
                        onToggle={() => togglePassword('currentPassword')}
                      />
                    }
                  />

                  <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6">
                    <div className="flex flex-col gap-2">
                      <TextField
                        id={fieldIds.newPassword}
                        label="Nueva contraseña"
                        type={
                          visiblePasswords.newPassword ? 'text' : 'password'
                        }
                        name="newPassword"
                        autoComplete="new-password"
                        placeholder="Mínimo 8 caracteres"
                        value={newPassword}
                        error={errors.newPassword}
                        onChange={(event) =>
                          updateField(
                            'newPassword',
                            event.target.value,
                            setNewPassword,
                          )
                        }
                        trailing={
                          <PasswordToggle
                            visible={Boolean(visiblePasswords.newPassword)}
                            label="nueva contraseña"
                            onToggle={() => togglePassword('newPassword')}
                          />
                        }
                      />
                      {newPassword ? (
                        <PasswordStrength password={newPassword} />
                      ) : null}
                    </div>

                    <TextField
                      id={fieldIds.confirmPassword}
                      label="Confirmar nueva contraseña"
                      type={
                        visiblePasswords.confirmPassword ? 'text' : 'password'
                      }
                      name="confirmPassword"
                      autoComplete="new-password"
                      placeholder="Repite la nueva contraseña"
                      value={confirmPassword}
                      error={errors.confirmPassword}
                      onChange={(event) =>
                        updateField(
                          'confirmPassword',
                          event.target.value,
                          setConfirmPassword,
                        )
                      }
                      trailing={
                        <PasswordToggle
                          visible={Boolean(visiblePasswords.confirmPassword)}
                          label="confirmación"
                          onToggle={() => togglePassword('confirmPassword')}
                        />
                      }
                    />
                  </div>
                </div>

                {feedback ? (
                  <div
                    role={feedback.tone === 'error' ? 'alert' : 'status'}
                    className={cn(
                      'flex items-start gap-2 rounded-lg px-4 py-3 font-display text-label-md',
                      feedbackStyles[feedback.tone].container,
                    )}
                  >
                    <Icon
                      name={feedbackStyles[feedback.tone].icon}
                      className="text-[20px]"
                    />
                    <span className="pt-px">{feedback.message}</span>
                  </div>
                ) : null}

                <div className="flex justify-end md:pt-2">
                  <Button
                    type="submit"
                    disabled={saving}
                    aria-busy={saving}
                    className="w-full gap-2 md:w-auto md:px-8"
                  >
                    <Icon
                      name={saving ? 'progress_activity' : 'save'}
                      className={cn(
                        'text-[20px]',
                        saving && 'animate-spin motion-reduce:animate-none',
                      )}
                    />
                    {saving ? 'Guardando…' : 'Guardar cambios'}
                  </Button>
                </div>
              </section>
            </form>
          </div>
        </div>
      </main>

      <Toast message={toast} />

      <ConfirmDialog
        open={logoutOpen}
        title="¿Cerrar sesión?"
        description="Tendrás que volver a iniciar sesión para gestionar tus cuestionarios."
        confirmLabel="Cerrar sesión"
        icon="logout"
        confirmVariant="danger"
        onConfirm={handleLogout}
        onClose={() => setLogoutOpen(false)}
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuenta" />
    </div>
  )
}
