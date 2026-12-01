import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { QuizCard } from '../../components/quiz/QuizCard'
import { quizToneStyles } from '../../components/quiz/quizToneStyles'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { mockHistorySessions, mockQuizzes, mockRoom } from '../../data/mockData'
import type { Quiz } from '../../data/types'
import { cn } from '../../lib/cn'

const ALL_SUBJECTS = 'all'
const LAUNCH_DELAY_MS = 700

const subjects = Array.from(new Set(mockQuizzes.map((quiz) => quiz.subject)))
const publishedCount = mockQuizzes.filter(
  (quiz) => quiz.status === 'published',
).length

function normalize(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function toneForQuiz(quizId: string) {
  const quiz = mockQuizzes.find((item) => item.id === quizId)
  return quizToneStyles[quiz?.coverTone ?? 'biology']
}

export function TeacherDashboardPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState(ALL_SUBJECTS)
  const [launchingQuiz, setLaunchingQuiz] = useState<Quiz | null>(null)
  const launchTimer = useRef<number | undefined>(undefined)
  const searchInput = useRef<HTMLInputElement>(null)

  useEffect(() => () => window.clearTimeout(launchTimer.current), [])

  const visibleQuizzes = useMemo(() => {
    const normalizedQuery = normalize(query)

    return mockQuizzes.filter((quiz) => {
      const matchesSubject =
        subject === ALL_SUBJECTS || quiz.subject === subject
      const matchesQuery =
        !normalizedQuery ||
        normalize(quiz.title).includes(normalizedQuery) ||
        normalize(quiz.subject).includes(normalizedQuery)

      return matchesSubject && matchesQuery
    })
  }, [query, subject])

  const hasActiveFilters = query.trim() !== '' || subject !== ALL_SUBJECTS

  function handleLaunch(quiz: Quiz) {
    if (launchingQuiz) return

    setLaunchingQuiz(quiz)
    launchTimer.current = window.setTimeout(() => {
      sessionStorage.setItem(
        'mockTeacherRoom',
        JSON.stringify({ ...mockRoom, quizId: quiz.id, status: 'waiting' }),
      )
      navigate(`/docente/salas/${mockRoom.pin}/espera`)
    }, LAUNCH_DELAY_MS)
  }

  function clearFilters() {
    setQuery('')
    setSubject(ALL_SUBJECTS)
    searchInput.current?.focus()
  }

  const filterOptions = [
    { value: ALL_SUBJECTS, label: `Todos (${mockQuizzes.length})` },
    ...subjects.map((item) => ({ value: item, label: item })),
  ]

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

            <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6">
              <div className="relative order-first lg:order-last lg:col-span-5">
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
                    onClick={() => {
                      setQuery('')
                      searchInput.current?.focus()
                    }}
                    aria-label="Borrar búsqueda"
                    className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                  >
                    <Icon name="close" className="text-[20px]" />
                  </button>
                ) : null}
              </div>

              <div
                role="group"
                aria-label="Filtrar por materia"
                className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pt-0.5 pb-1.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 lg:col-span-7 [&::-webkit-scrollbar]:hidden"
              >
                {filterOptions.map((option) => {
                  const isActive = subject === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSubject(option.value)}
                      className={cn(
                        'min-h-10 shrink-0 rounded-full px-4 py-2 font-display text-label-md transition-all',
                        isActive
                          ? 'bg-primary text-on-primary shadow-[0_3px_0_0_#1b1b21] active:translate-y-0.5 active:shadow-none md:bg-primary-fixed md:text-on-primary-fixed md:shadow-none'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high md:bg-surface-container-low md:hover:bg-surface-container',
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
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
                  Prueba con otro término o cambia el filtro de materia.
                </p>
                {hasActiveFilters ? (
                  <Button
                    variant="neutral"
                    size="md"
                    onClick={clearFilters}
                    className="mt-3 gap-2"
                  >
                    <Icon name="filter_alt_off" className="text-[20px]" />
                    Limpiar búsqueda y filtros
                  </Button>
                ) : null}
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
                Últimas {mockHistorySessions.length} sesiones finalizadas
              </span>
              <Link
                to="/docente/historial"
                className="shrink-0 rounded-lg px-2 py-2 font-display text-label-md text-primary transition-colors hover:bg-primary-fixed/40 md:hidden"
              >
                Ver todo
              </Link>
            </div>

            <ul className="flex flex-col gap-2 md:hidden">
              {mockHistorySessions.map((session) => {
                const tone = toneForQuiz(session.quizId)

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
                    {mockHistorySessions.map((session, index) => (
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
                                toneForQuiz(session.quizId).dot,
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

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-28 z-50 flex justify-center md:inset-x-auto md:right-6 md:bottom-6"
      >
        {launchingQuiz ? (
          <div className="flex items-center gap-3 rounded-xl bg-inverse-surface px-5 py-4 text-inverse-on-surface shadow-xl">
            <Icon
              name="sensors"
              className="text-[22px] text-primary-fixed-dim"
            />
            <span className="font-display text-label-md">
              Preparando sala para “{launchingQuiz.title}”…
            </span>
          </div>
        ) : null}
      </div>

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
