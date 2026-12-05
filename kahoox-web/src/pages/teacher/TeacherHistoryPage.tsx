import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { HistoryStatus } from '../../components/history/HistoryStatus'
import { SessionHistoryList } from '../../components/history/SessionHistoryList'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Icon } from '../../components/ui/Icon'
import type { HistorySession } from '../../data/types'
import { useHistorySessions } from '../../lib/api/useGames'

type SortKey = 'recent' | 'players' | 'accuracy-high' | 'accuracy-low'

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'recent', label: 'Más recientes' },
  { value: 'players', label: 'Más participantes' },
  { value: 'accuracy-high', label: 'Mayor precisión' },
  { value: 'accuracy-low', label: 'Menor precisión' },
]

function normalize(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function sortSessions(sessions: HistorySession[], sort: SortKey) {
  if (sort === 'recent') return sessions
  return [...sessions].sort((a, b) => {
    if (sort === 'players') return b.playerCount - a.playerCount
    if (sort === 'accuracy-high') return b.accuracy - a.accuracy
    return a.accuracy - b.accuracy
  })
}

export function TeacherHistoryPage() {
  const { sessions: loaded, error, mutate } = useHistorySessions()
  const sessions = useMemo(() => loaded ?? [], [loaded])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('recent')

  const visible = useMemo(() => {
    const normalizedQuery = normalize(query)
    const filtered = normalizedQuery
      ? sessions.filter((session) =>
          normalize(session.quizTitle).includes(normalizedQuery),
        )
      : sessions
    return sortSessions(filtered, sort)
  }, [sessions, query, sort])

  const totalPlayers = sessions.reduce(
    (sum, session) => sum + session.playerCount,
    0,
  )
  const averageAccuracy = sessions.length
    ? Math.round(
        sessions.reduce((sum, session) => sum + session.accuracy, 0) /
          sessions.length,
      )
    : 0

  const stats = [
    {
      icon: 'event_available',
      label: 'Sesiones finalizadas',
      value: loaded ? sessions.length : '—',
    },
    {
      icon: 'groups',
      label: 'Estudiantes alcanzados',
      value: loaded ? totalPlayers : '—',
    },
    {
      icon: 'target',
      label: 'Precisión media',
      value: loaded ? `${averageAccuracy}%` : '—',
    },
  ]

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="historial" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="flex flex-col gap-1">
            <span className="hidden font-display text-label-sm text-ink-secondary uppercase tracking-widest md:block">
              Registro de actividad
            </span>
            <h1 className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:text-headline-lg">
              Historial de sesiones
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant md:text-body-md">
              Revisa cómo les fue a tus grupos y abre el reporte de cada
              partida.
            </p>
          </section>

          <section
            aria-label="Resumen"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-6"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-6"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary-fixed text-on-primary-fixed">
                  <Icon name={stat.icon} className="text-[24px]" />
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-headline-sm text-on-surface tabular-nums md:text-headline-md">
                    {stat.value}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {stat.label}
                  </span>
                </span>
              </div>
            ))}
          </section>

          <section
            aria-labelledby="sessions-heading"
            className="flex flex-col gap-4 md:gap-6"
          >
            <h2 id="sessions-heading" className="sr-only">
              Sesiones
            </h2>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-md">
                <label htmlFor="history-search" className="sr-only">
                  Buscar sesiones por cuestionario
                </label>
                <Icon
                  name="search"
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[22px] text-on-surface-variant"
                />
                <input
                  id="history-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por cuestionario…"
                  autoComplete="off"
                  className="h-12 w-full rounded-xl bg-surface-container-lowest pr-4 pl-12 font-body text-body-md text-on-surface shadow-sm placeholder:text-outline [&::-webkit-search-cancel-button]:hidden"
                />
              </div>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="history-sort"
                  className="font-display text-label-md text-on-surface-variant"
                >
                  Ordenar por
                </label>
                <select
                  id="history-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="h-12 flex-1 rounded-xl bg-surface-container-lowest px-4 font-display text-label-md text-on-surface shadow-sm md:flex-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p role="status" className="sr-only">
              {!loaded
                ? 'Cargando sesiones…'
                : visible.length === 1
                  ? 'Se muestra 1 sesión'
                  : `Se muestran ${visible.length} sesiones`}
            </p>

            {!loaded ? (
              error ? (
                <HistoryStatus kind="error" onRetry={() => void mutate()} />
              ) : (
                <HistoryStatus kind="loading" />
              )
            ) : visible.length > 0 ? (
              <SessionHistoryList sessions={visible} showAccuracy />
            ) : sessions.length > 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                <Icon
                  name="search_off"
                  className="text-[40px] text-ink-primary"
                />
                <p className="font-display text-title-lg text-on-surface">
                  No hay sesiones con ese nombre
                </p>
                <Button
                  variant="neutral"
                  size="md"
                  onClick={() => setQuery('')}
                  className="mt-3 gap-2"
                >
                  <Icon name="close" className="text-[20px]" />
                  Limpiar búsqueda
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low px-6 py-10 text-center">
                <Icon name="history" className="text-[40px] text-ink-primary" />
                <p className="font-display text-title-lg text-on-surface">
                  Aún no tienes sesiones
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Inicia una sala desde tus cuestionarios para verla aquí.
                </p>
                <Link
                  to="/docente"
                  className={buttonStyles({
                    size: 'md',
                    className: 'mt-3 gap-2',
                  })}
                >
                  <Icon name="quiz" className="text-[20px]" />
                  Ir a mis cuestionarios
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>

      <TeacherFooter />
      <TeacherBottomNav active="historial" />
    </div>
  )
}
