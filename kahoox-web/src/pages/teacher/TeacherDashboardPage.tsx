import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { QuizCard } from '../../components/quiz/QuizCard'
import { quizToneStyles } from '../../components/quiz/quizToneStyles'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { loadHistory } from '../../data/historyStore'
import { mockRoom } from '../../data/mockData'
import { resetLiveRoom } from '../../data/liveRoom'
import { loadQuizzes } from '../../data/quizStore'
import type { Quiz } from '../../data/types'
import { cn } from '../../lib/cn'

const LAUNCH_DELAY_MS = 700

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function toneForQuiz(quizzes: Quiz[], quizId: string) {
  const quiz = quizzes.find((item) => item.id === quizId)
  return quizToneStyles[quiz?.coverTone ?? 'biology']
}

export function TeacherDashboardPage() {
  const navigate = useNavigate()
  const [quizzes] = useState(loadQuizzes)
  const [history] = useState(loadHistory)
  const [query, setQuery] = useState('')
  const [launchingQuiz, setLaunchingQuiz] = useState<Quiz | null>(null)
  const launchTimer = useRef<number | undefined>(undefined)
  const searchInput = useRef<HTMLInputElement>(null)

  useEffect(() => () => window.clearTimeout(launchTimer.current), [])

  const visibleQuizzes = useMemo(() => {
    const normalizedQuery = normalize(query)

    if (!normalizedQuery) return quizzes

    return quizzes.filter(
      (quiz) =>
        normalize(quiz.title).includes(normalizedQuery) ||
        normalize(quiz.subject).includes(normalizedQuery),
    )
  }, [query, quizzes])

  const publishedCount = quizzes.filter(
    (quiz) => quiz.status === 'published',
  ).length

  function handleLaunch(quiz: Quiz) {
    if (launchingQuiz) return

    setLaunchingQuiz(quiz)
    launchTimer.current = window.setTimeout(() => {
      sessionStorage.setItem(
        'mockTeacherRoom',
        JSON.stringify({ ...mockRoom, quizId: quiz.id, status: 'waiting' }),
      )
      resetLiveRoom(mockRoom.pin, quiz)
      navigate(`/docente/salas/${mockRoom.pin}/espera`)
    }, LAUNCH_DELAY_MS)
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
              <span className="hidden font-display text-label-sm uppercase tracking-widest text-primary md:block">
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
              className="inline-flex h-12 shrink-0 items-center gap-1 rounded-lg bg-primary px-4 font-display text-label-md text-on-primary shadow-[0_4px_0_0_#1b1b21] transition-all hover:bg-primary-container active:translate-y-1 active:shadow-none md:h-auto md:gap-2 md:rounded-xl md:px-8 md:py-4 md:text-label-lg md:shadow-[0_4px_0_0_var(--color-primary-container)] md:hover:bg-primary-container"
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
                placeholder="Buscar por título o materia…"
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
              {visibleQuizzes.length === 1
                ? 'Se muestra 1 cuestionario'
                : `Se muestran ${visibleQuizzes.length} cuestionarios`}
            </p>

            {visibleQuizzes.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
                {visibleQuizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    isLaunching={launchingQuiz?.id === quiz.id}
                    launchDisabled={launchingQuiz !== null}
                    onLaunch={handleLaunch}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                <Icon name="quiz" className="text-[40px] text-primary" />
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
                <span className="hidden font-display text-label-sm uppercase tracking-widest text-secondary md:block">
                  Registro de actividad
                </span>
                <h2
                  id="history-heading"
                  className="font-display text-headline-sm text-on-surface md:text-headline-md"
                >
                  Historial de sesiones pasadas
                </h2>
              </div>
              <span className="hidden shrink-0 font-body text-body-sm text-on-surface-variant md:block">
                Últimas {history.length} sesiones finalizadas
              </span>
              <Link
                to="/docente/historial"
                className="shrink-0 rounded-lg px-2 py-2 font-display text-label-md text-primary transition-colors hover:bg-primary-fixed/40 md:hidden"
              >
                Ver todo
              </Link>
            </div>

            <ul className="flex flex-col gap-2 md:hidden">
              {history.map((session) => {
                const tone = toneForQuiz(quizzes, session.quizId)

                return (
                  <li key={session.id}>
                    <Link
                      to={`/docente/salas/${session.pin}/resultados`}
                      className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid h-12 w-12 shrink-0 place-items-center rounded-lg',
                          tone.tile,
                        )}
                      >
                        <Icon name="emoji_events" className="text-[24px]" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h3 className="truncate font-display text-title-lg text-on-surface">
                          {session.quizTitle}
                        </h3>
                        <p className="flex flex-wrap items-center gap-x-2 font-body text-body-sm text-on-surface-variant">
                          <span className="whitespace-nowrap">
                            {session.playerCount} alumnos
                          </span>
                          <span aria-hidden="true">•</span>
                          <span className="whitespace-nowrap">
                            {session.dateLabel}
                          </span>
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-secondary-fixed px-2 py-0.5 font-display text-label-sm text-on-secondary-fixed">
                            {session.accuracy}% aciertos
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-display text-label-sm text-primary">
                            Ver reporte
                            <Icon
                              name="chevron_right"
                              className="text-[18px]"
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="hidden overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant">
                      <th
                        scope="col"
                        className="px-6 py-4 font-display text-label-md"
                      >
                        Cuestionario
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-4 font-display text-label-md"
                      >
                        Fecha
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-4 font-display text-label-md"
                      >
                        Participantes
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-4 text-right font-display text-label-md"
                      >
                        Acción
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((session, index) => (
                      <tr
                        key={session.id}
                        className={cn(
                          'transition-colors hover:bg-surface-container-low',
                          index % 2 === 1 && 'bg-surface-container-low/40',
                        )}
                      >
                        <th scope="row" className="px-6 py-4 font-normal">
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={cn(
                                'h-2.5 w-2.5 shrink-0 rounded-full',
                                toneForQuiz(quizzes, session.quizId).dot,
                              )}
                            />
                            <span className="font-display text-title-lg text-on-surface">
                              {session.quizTitle}
                            </span>
                          </div>
                        </th>
                        <td className="px-6 py-4 font-body text-body-md whitespace-nowrap text-on-surface-variant">
                          {session.dateLabel}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary-fixed px-2 py-1 font-display text-label-md whitespace-nowrap text-on-secondary-fixed">
                            <Icon name="group" className="text-[16px]" />
                            {session.playerCount} estudiantes
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            to={`/docente/salas/${session.pin}/resultados`}
                            aria-label={`Ver resultados de ${session.quizTitle}, ${session.dateLabel}`}
                            className="inline-flex items-center gap-1 rounded-lg px-4 py-2 font-display text-label-md whitespace-nowrap text-primary transition-colors hover:bg-primary-fixed/40 hover:text-primary-container"
                          >
                            Ver resultados
                            <Icon
                              name="arrow_forward"
                              className="text-[18px]"
                            />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Toast
        message={
          launchingQuiz
            ? `Preparando sala para “${launchingQuiz.title}”…`
            : null
        }
        icon="sensors"
        iconClassName="text-primary-fixed-dim"
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
