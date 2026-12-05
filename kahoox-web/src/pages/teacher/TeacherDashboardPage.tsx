import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { HistoryStatus } from '../../components/history/HistoryStatus'
import { SessionHistoryList } from '../../components/history/SessionHistoryList'
import { QuizCard } from '../../components/quiz/QuizCard'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { resetLiveRoom } from '../../data/liveRoom'
import type { Quiz } from '../../data/types'
import { gamesApi } from '../../lib/api/games'
import { useHistorySessions } from '../../lib/api/useGames'
import type { QuestionSetOut } from '../../lib/api/types'
import { toQuiz } from '../../lib/api/quizMapping'
import {
  useQuestionSet,
  useQuestionSetList,
} from '../../lib/api/useQuestionSets'

const TOAST_DURATION_MS = 3200

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

type ApiQuizCardProps = {
  set: QuestionSetOut
  launchingId: string | null
  onLaunch: (quiz: Quiz) => void
}

// La lista del API no trae las preguntas: cada tarjeta carga el detalle
// (también deja el editor en caché).
function ApiQuizCard({ set, launchingId, onLaunch }: ApiQuizCardProps) {
  const { data } = useQuestionSet(set.id)
  const quiz = toQuiz(data ?? set)

  return (
    <QuizCard
      quiz={quiz}
      isLaunching={launchingId === quiz.id}
      launchDisabled={launchingId !== null || !data}
      onLaunch={onLaunch}
    />
  )
}

const RECENT_SESSIONS = 4

export function TeacherDashboardPage() {
  const navigate = useNavigate()
  const {
    data: page,
    error: listError,
    isLoading,
    mutate: reloadList,
  } = useQuestionSetList()
  const {
    sessions: history,
    error: historyError,
    mutate: reloadHistory,
  } = useHistorySessions()
  const recentHistory = history?.slice(0, RECENT_SESSIONS)
  const [query, setQuery] = useState('')
  const [launchingQuiz, setLaunchingQuiz] = useState<Quiz | null>(null)
  const [launchError, setLaunchError] = useState<string | null>(null)
  const errorTimer = useRef<number | undefined>(undefined)
  const searchInput = useRef<HTMLInputElement>(null)

  useEffect(() => () => window.clearTimeout(errorTimer.current), [])

  const sets = useMemo(() => page?.items ?? [], [page])

  const visibleSets = useMemo(() => {
    const normalizedQuery = normalize(query)

    if (!normalizedQuery) return sets

    return sets.filter((set) =>
      normalize(toQuiz(set).title || 'Cuestionario sin título').includes(
        normalizedQuery,
      ),
    )
  }, [query, sets])

  const publishedCount = sets.filter(
    (set) => toQuiz(set).status === 'published',
  ).length

  async function handleLaunch(quiz: Quiz) {
    if (launchingQuiz) return

    setLaunchingQuiz(quiz)
    setLaunchError(null)
    try {
      const game = await gamesApi.create(Number(quiz.id))
      // La partida en vivo sigue en mock: se guarda el cuestionario bajo el
      // código real para que las pantallas de juego lo usen.
      resetLiveRoom(game.code, quiz)
      navigate(`/docente/salas/${game.code}/espera`)
    } catch {
      setLaunchingQuiz(null)
      setLaunchError('No pudimos crear la sala. Inténtalo de nuevo.')
      window.clearTimeout(errorTimer.current)
      errorTimer.current = window.setTimeout(
        () => setLaunchError(null),
        TOAST_DURATION_MS,
      )
    }
  }

  function clearSearch() {
    setQuery('')
    searchInput.current?.focus()
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="flex flex-wrap items-center justify-between gap-4 md:items-end md:gap-6">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="hidden font-display text-label-sm uppercase tracking-widest text-ink-primary md:block">
                Panel del docente
              </span>
              <h1 className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:text-headline-lg">
                Mis cuestionarios
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant md:text-body-md">
                <span className="md:hidden">
                  {publishedCount} cuestionarios listos para jugar
                </span>
                <span className="hidden md:inline">
                  Gestiona tus evaluaciones en vivo, edita preguntas o inicia
                  una nueva sala.
                </span>
              </p>
            </div>

            <Link
              to="/docente/cuestionarios/nuevo"
              className="inline-flex h-12 shrink-0 items-center gap-1 rounded-lg bg-primary px-4 font-display text-label-md text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] transition-all hover:bg-primary-container active:translate-y-1 active:shadow-none md:h-auto md:gap-2 md:rounded-xl md:px-8 md:py-4 md:text-label-lg md:shadow-[0_4px_0_0_var(--color-primary-container)] md:hover:bg-primary-container"
            >
              <Icon name="add" className="text-[20px] md:hidden" />
              <Icon
                name="add_circle"
                className="hidden text-[22px] md:inline-block"
              />
              Crear cuestionario
            </Link>
          </section>

          <section
            aria-labelledby="quizzes-heading"
            className="flex flex-col gap-4 md:gap-6"
          >
            <h2 id="quizzes-heading" className="sr-only">
              Cuestionarios
            </h2>

            <div className="relative w-full md:max-w-xl">
              <label htmlFor="quiz-search" className="sr-only">
                Buscar cuestionarios
              </label>
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[22px] text-on-surface-variant"
              />
              <input
                ref={searchInput}
                id="quiz-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por título…"
                autoComplete="off"
                className="h-12 w-full rounded-lg bg-surface-container-lowest pr-12 pl-12 font-body text-body-md text-on-surface shadow-sm placeholder:text-outline focus-visible:outline-primary-container md:rounded-xl [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Borrar búsqueda"
                  className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                >
                  <Icon name="close" className="text-[20px]" />
                </button>
              ) : null}
            </div>

            <p role="status" className="sr-only">
              {isLoading
                ? 'Cargando cuestionarios…'
                : visibleSets.length === 1
                  ? 'Se muestra 1 cuestionario'
                  : `Se muestran ${visibleSets.length} cuestionarios`}
            </p>

            {isLoading ? (
              <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    aria-hidden="true"
                    className="h-40 animate-pulse rounded-xl bg-surface-container-low motion-reduce:animate-none md:h-64"
                  />
                ))}
              </div>
            ) : listError && !page ? (
              <div
                role="alert"
                className="flex flex-col items-center gap-2 rounded-xl bg-error-container px-6 py-10 text-center text-on-error-container"
              >
                <Icon name="cloud_off" className="text-[40px]" />
                <p className="font-display text-title-lg">
                  No pudimos cargar tus cuestionarios
                </p>
                <p className="max-w-sm font-body text-body-sm">
                  Revisa tu conexión e inténtalo de nuevo.
                </p>
                <Button
                  variant="neutral"
                  size="md"
                  onClick={() => void reloadList()}
                  className="mt-3 gap-2"
                >
                  <Icon name="refresh" className="text-[20px]" />
                  Reintentar
                </Button>
              </div>
            ) : sets.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                <Icon
                  name="post_add"
                  className="text-[40px] text-ink-primary"
                />
                <p className="font-display text-title-lg text-on-surface">
                  Aún no tienes cuestionarios
                </p>
                <p className="max-w-sm font-body text-body-sm text-on-surface-variant">
                  Crea el primero y añade al menos 10 preguntas para jugarlo en
                  vivo.
                </p>
                <Link
                  to="/docente/cuestionarios/nuevo"
                  className={buttonStyles({
                    size: 'md',
                    className: 'mt-3 gap-2',
                  })}
                >
                  <Icon name="add" className="text-[20px]" />
                  Crear cuestionario
                </Link>
              </div>
            ) : visibleSets.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
                {visibleSets.map((set) => (
                  <ApiQuizCard
                    key={set.id}
                    set={set}
                    launchingId={launchingQuiz?.id ?? null}
                    onLaunch={(quiz) => void handleLaunch(quiz)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                <Icon name="quiz" className="text-[40px] text-ink-primary" />
                <p className="font-display text-title-lg text-on-surface">
                  No encontramos cuestionarios
                </p>
                <p className="max-w-sm font-body text-body-sm text-on-surface-variant">
                  Prueba con otro término de búsqueda.
                </p>
                <Button
                  variant="neutral"
                  size="md"
                  onClick={clearSearch}
                  className="mt-3 gap-2"
                >
                  <Icon name="close" className="text-[20px]" />
                  Limpiar búsqueda
                </Button>
              </div>
            )}
          </section>

          <section
            aria-labelledby="history-heading"
            className="flex flex-col gap-4 pt-2 md:gap-6 md:pt-8"
          >
            <div className="flex items-end justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="hidden font-display text-label-sm uppercase tracking-widest text-ink-secondary md:block">
                  Registro de actividad
                </span>
                <h2
                  id="history-heading"
                  className="font-display text-headline-sm text-on-surface md:text-headline-md"
                >
                  Historial de sesiones pasadas
                </h2>
              </div>
              {recentHistory?.length ? (
                <Link
                  to="/docente/historial"
                  className="hidden shrink-0 items-center gap-1 rounded-lg px-3 py-2 font-display text-label-md text-ink-primary transition-colors hover:bg-primary-fixed/40 md:inline-flex"
                >
                  Ver todo el historial
                  <Icon name="arrow_forward" className="text-[18px]" />
                </Link>
              ) : null}
              <Link
                to="/docente/historial"
                className="shrink-0 rounded-lg px-2 py-2 font-display text-label-md text-ink-primary transition-colors hover:bg-primary-fixed/40 md:hidden"
              >
                Ver todo
              </Link>
            </div>

            {recentHistory ? (
              recentHistory.length > 0 ? (
                <SessionHistoryList sessions={recentHistory} />
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                  <Icon
                    name="history"
                    className="text-[40px] text-ink-primary"
                  />
                  <p className="font-display text-title-lg text-on-surface">
                    Aún no tienes sesiones finalizadas
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Cuando termines una partida, la verás aquí.
                  </p>
                </div>
              )
            ) : historyError ? (
              <HistoryStatus
                kind="error"
                onRetry={() => void reloadHistory()}
              />
            ) : (
              <HistoryStatus kind="loading" />
            )}
          </section>
        </div>
      </main>

      <Toast
        message={
          launchError ??
          (launchingQuiz
            ? `Preparando sala para “${launchingQuiz.title}”…`
            : null)
        }
        icon={launchError ? 'error' : 'sensors'}
        iconClassName={
          launchError
            ? 'text-error-container'
            : 'text-primary-fixed-dim dark:text-primary-container'
        }
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
