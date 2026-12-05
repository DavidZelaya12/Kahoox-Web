import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { StudentFooter } from '../../components/layout/StudentFooter'
import { StudentHeader } from '../../components/layout/StudentHeader'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { updateLiveRoom } from '../../data/liveRoom'
import { mockNicknameSuggestions } from '../../data/mockData'
import type { Player } from '../../data/types'
import { guestApi } from '../../lib/api/guest'
import { ApiError } from '../../lib/api/http'
import { cn } from '../../lib/cn'
import { setGuestSession } from '../../lib/guest/session'
import { ThemeToggle } from '../../components/ui/ThemeToggle'

type AvatarColor = {
  id: string
  label: string
  value: string
  text: string
}

const avatarColors: AvatarColor[] = [
  { id: 'morado', label: 'Morado', value: '#46178f', text: '#ffffff' },
  { id: 'azul', label: 'Azul', value: '#005cbc', text: '#ffffff' },
  { id: 'rojo', label: 'Rojo', value: '#ba1a1a', text: '#ffffff' },
  { id: 'ambar', label: 'Ámbar', value: '#fabc2f', text: '#261900' },
  { id: 'celeste', label: 'Celeste', value: '#5395fd', text: '#002d62' },
  { id: 'oscuro', label: 'Oscuro', value: '#2f2000', text: '#ffffff' },
]

const suggestionStyles = [
  'bg-secondary-fixed text-on-secondary-fixed md:bg-surface-container md:text-on-surface',
  'bg-primary-fixed text-on-primary-fixed md:bg-surface-container md:text-on-surface',
  'bg-tertiary-fixed text-on-tertiary-fixed md:bg-surface-container md:text-on-surface',
]

const suggestionIcons = ['auto_awesome', 'bolt', 'rocket_launch']

function formatRoomCode(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 6)
  return digits.length > 3 ? `${digits.slice(0, 3)} ${digits.slice(3)}` : digits
}

function getInitials(nickname: string) {
  const trimmed = nickname.trim()

  if (!trimmed) return '?'

  const words = trimmed.split(/\s+/).filter(Boolean)

  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }

  const compact = trimmed.replace(/[^\p{L}\p{N}]/gu, '')
  const capitals = [...compact].filter((character) => /\p{Lu}/u.test(character))

  if (capitals.length >= 2) {
    return `${capitals[0]}${capitals[1]}`.toUpperCase()
  }

  return compact.charAt(0).toUpperCase() || '?'
}

export function StudentProfilePage() {
  const navigate = useNavigate()
  const { pin } = useParams<{ pin: string }>()
  const inputRef = useRef<HTMLInputElement>(null)

  const roomPin = pin?.replace(/\D/g, '').slice(0, 6) ?? ''
  const displayPin = formatRoomCode(roomPin)

  const [nickname, setNickname] = useState('')
  const [selectedColor, setSelectedColor] = useState(avatarColors[0])
  const [error, setError] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)

  const initials = getInitials(nickname)

  function validateNickname(value: string) {
    const trimmed = value.trim().replace(/\s+/g, ' ')

    if (!trimmed) {
      return 'Escribe un pseudónimo para entrar.'
    }

    if (trimmed.length < 3) {
      return 'El pseudónimo debe tener al menos 3 caracteres.'
    }

    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (joining) return

    const validationError = validateNickname(nickname)

    if (validationError) {
      setError(validationError)
      inputRef.current?.focus()
      return
    }

    const cleanNickname = nickname.trim().replace(/\s+/g, ' ')

    setJoining(true)
    setError(null)
    let joined
    try {
      joined = await guestApi.join(roomPin, {
        nickname: cleanNickname,
        avatar_color: selectedColor.value,
      })
    } catch (requestError) {
      setJoining(false)
      setError(
        requestError instanceof ApiError
          ? requestError.status === 404
            ? 'Esta sala ya no existe. Vuelve a introducir el código.'
            : /nickname/i.test(requestError.message)
              ? 'Ese pseudónimo ya está en uso en esta sala. Elige otro.'
              : requestError.status === 409
                ? 'La sala ya no admite jugadores: la partida comenzó o se cerró.'
                : 'No pudimos unirte a la sala. Inténtalo de nuevo.'
          : 'No pudimos conectar con la sala. Revisa tu conexión.',
      )
      inputRef.current?.focus()
      return
    }

    setGuestSession({
      code: roomPin,
      participantId: joined.participant_id,
      nickname: joined.nickname,
      token: joined.token,
    })

    const player: Player = {
      id: String(joined.participant_id),
      nickname: joined.nickname,
      initials: getInitials(cleanNickname),
      avatarColor: selectedColor.value,
      score: 0,
      streak: 0,
      accuracy: 0,
      rank: 0,
    }

    sessionStorage.setItem('mockStudentPlayer', JSON.stringify(player))
    updateLiveRoom(roomPin, (room) => ({
      ...room,
      joinedPlayers: [
        ...room.joinedPlayers,
        {
          id: player.id,
          nickname: player.nickname,
          initials: player.initials,
          avatarColor: player.avatarColor,
        },
      ],
    }))
    navigate(`/estudiante/sala/${roomPin}/espera`)
  }

  function applySuggestion(suggestion: string) {
    setNickname(suggestion)
    setError(null)
    inputRef.current?.focus()
  }

  function clearNickname() {
    setNickname('')
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <StudentHeader />

      <main className="flex flex-1 flex-col md:pt-16">
        <section className="relative flex flex-1 flex-col items-center overflow-hidden px-4 py-4 md:px-6 md:py-12 lg:px-12 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block"
          >
            <div className="absolute -top-12 -left-12 h-72 w-72 rounded-full bg-primary-fixed/40 blur-3xl" />
            <div className="absolute -right-12 -bottom-16 h-80 w-80 rounded-full bg-secondary-fixed/40 blur-3xl" />
          </div>

          <form
            onSubmit={(event) => void handleSubmit(event)}
            noValidate
            className="relative z-10 flex w-full max-w-md flex-col gap-4 md:max-w-xl md:gap-5 md:rounded-xl md:bg-surface-container-lowest md:p-8 md:shadow-xl lg:p-10"
          >
            <div className="flex flex-col gap-3 md:items-center md:text-center">
              <div className="flex items-center justify-between gap-2 md:justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed px-4 py-1.5 font-display text-label-md font-bold text-on-primary-fixed shadow-sm">
                  <Icon
                    name="tag"
                    filled
                    className="text-[16px] text-ink-primary"
                  />
                  Sala {displayPin}
                </span>

                <span className="flex items-center gap-1 md:hidden">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 font-display text-label-sm font-bold text-on-surface-variant">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />
                    En vivo
                  </span>
                  <ThemeToggle />
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:text-headline-lg">
                  Crea tu perfil
                </h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Elige tu pseudónimo y un color para tu avatar
                  <span className="hidden md:inline"> de iniciales</span>.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-5 rounded-xl bg-surface-container-lowest p-6 shadow-md md:gap-6 md:rounded-none md:bg-transparent md:p-0 md:shadow-none">
              <div className="relative">
                <div
                  className="grid h-24 w-24 place-items-center rounded-full shadow-lg transition-colors duration-200 md:h-28 md:w-28"
                  style={{
                    backgroundColor: selectedColor.value,
                    color: selectedColor.text,
                  }}
                >
                  <span className="select-none font-display text-display-lg-mobile font-extrabold tracking-tight md:text-display-lg">
                    {initials}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="absolute -right-1 -bottom-1 grid h-8 w-8 place-items-center rounded-full bg-surface-container-lowest text-ink-primary shadow-md"
                >
                  <Icon name="palette" filled className="text-[18px]" />
                </div>
              </div>

              <div className="flex w-full flex-col items-center gap-3">
                <span className="font-display text-label-sm font-bold tracking-[0.08em] text-on-surface-variant uppercase">
                  Color de avatar
                </span>

                <div
                  role="group"
                  aria-label="Color de avatar"
                  className="grid w-full max-w-xs grid-cols-6 gap-1.5 md:flex md:max-w-none md:justify-center md:gap-4"
                >
                  {avatarColors.map((color) => {
                    const isSelected = selectedColor.id === color.id

                    return (
                      <button
                        key={color.id}
                        type="button"
                        aria-label={color.label}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedColor(color)}
                        style={{
                          backgroundColor: color.value,
                          color: color.text,
                        }}
                        className={cn(
                          'mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full shadow-md ring-1 ring-black/10 ring-inset transition-transform duration-150 hover:scale-105 active:scale-95 md:h-11 md:w-11 dark:ring-white/25',
                          isSelected &&
                            'ring-offset-2 ring-offset-surface-container-lowest outline-3 outline-offset-2 outline-ink-primary',
                        )}
                      >
                        {isSelected ? (
                          <Icon name="check" className="text-[20px]" />
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-6 shadow-md md:gap-4 md:rounded-none md:bg-transparent md:p-0 md:shadow-none">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="nickname"
                  className="font-display text-label-md font-bold text-on-surface"
                >
                  Tu pseudónimo
                </label>

                <div className="relative flex items-center">
                  <input
                    ref={inputRef}
                    id="nickname"
                    name="nickname"
                    type="text"
                    autoComplete="nickname"
                    maxLength={16}
                    placeholder="Ej. RayoVeloz"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'nickname-error' : undefined}
                    value={nickname}
                    onChange={(event) => {
                      setNickname(event.target.value)
                      setError(null)
                    }}
                    className={cn(
                      'h-14 w-full rounded-lg bg-surface-container-low px-4 pr-12 font-display text-title-lg font-bold text-on-surface transition-colors placeholder:font-body placeholder:font-semibold placeholder:text-outline focus:bg-surface-container focus:outline-none',
                      error && 'ring-2 ring-ink-error/40',
                    )}
                  />

                  {nickname ? (
                    <button
                      type="button"
                      aria-label="Limpiar pseudónimo"
                      onClick={clearNickname}
                      className="absolute right-3 grid h-8 w-8 place-items-center rounded-full bg-surface-container-high text-on-surface-variant transition-colors hover:bg-surface-variant"
                    >
                      <Icon name="close" className="text-[18px]" />
                    </button>
                  ) : null}
                </div>
              </div>

              {error ? (
                <div
                  id="nickname-error"
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg bg-error-container p-3 text-on-error-container"
                >
                  <Icon name="error" filled className="mt-0.5 text-[18px]" />
                  <p className="min-w-0 flex-1 font-body text-body-sm">
                    {error}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col gap-2 pt-1">
                <span className="font-display text-label-sm font-bold text-on-surface-variant">
                  Sugerencias disponibles:
                </span>

                <div className="flex flex-wrap gap-2">
                  {mockNicknameSuggestions.map((suggestion, index) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => applySuggestion(suggestion)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-display text-label-md font-bold shadow-sm transition-transform active:scale-95 md:shadow-none md:hover:bg-primary-fixed md:hover:text-on-primary-fixed',
                        suggestionStyles[index],
                      )}
                    >
                      <Icon
                        name={suggestionIcons[index]}
                        className="text-[16px] md:hidden"
                      />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              disabled={joining}
              aria-busy={joining}
              className="h-14 gap-2 rounded-xl md:rounded-lg"
            >
              <span>{joining ? 'Entrando…' : 'Entrar a la sala'}</span>
              <Icon
                name={joining ? 'progress_activity' : 'arrow_forward'}
                className={cn(
                  'text-[20px]',
                  joining && 'animate-spin motion-reduce:animate-none',
                )}
              />
            </Button>
          </form>
        </section>
      </main>

      <StudentFooter />
    </div>
  )
}
