import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LeaderboardRow } from '../../components/game/LeaderboardRow'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Button } from '../../components/ui/Button'
import { EditorStatus } from '../../components/quiz/EditorStatus'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { questionAccuracy, toLivePlayer } from '../../lib/api/gameMapping'
import { useHostGame } from '../../lib/live/hostGameContext'

const TOP_COUNT = 5
const RING_RADIUS = 42
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function TeacherLeaderboardPage() {
  const navigate = useNavigate()
  const { code: pin, game, next, finish } = useHostGame()
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!game)
    return <EditorStatus kind="loading" label="Cargando clasificación…" />
  if (!leaving) {
    if (game.phase === 'lobby') {
      return <Navigate to={`/docente/salas/${pin}/espera`} replace />
    }
    if (game.phase === 'question' || game.phase === 'closed') {
      return <Navigate to={`/docente/salas/${pin}/en-vivo`} replace />
    }
    if (game.phase === 'finished') {
      return <Navigate to={`/docente/salas/${pin}/resultados`} replace />
    }
  }

  const total = game.question_count
  const questionNumber = (game.current_index ?? 0) + 1
  const isLast = questionNumber >= total
  const accuracy = questionAccuracy(game.option_counts)
  const leaderboard = game.leaderboard.slice(0, TOP_COUNT).map(toLivePlayer)
  const climber = [...leaderboard].sort(
    (a, b) =>
      (b.previousRank ?? b.rank) -
      b.rank -
      ((a.previousRank ?? a.rank) - a.rank),
  )[0]
  const climb = climber
    ? (climber.previousRank ?? climber.rank) - climber.rank
    : 0

  async function goNext() {
    setLeaving(true)
    setError(null)
    try {
      if (isLast) {
        await finish()
        navigate(`/docente/salas/${pin}/resultados`)
        return
      }
      await next()
      navigate(`/docente/salas/${pin}/en-vivo`)
    } catch {
      setLeaving(false)
      setError('No se pudo continuar. Inténtalo de nuevo.')
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:flex-row md:items-end md:justify-between md:bg-transparent md:p-0 md:shadow-none">
            <div className="flex min-w-0 flex-col gap-2">
              <span className="inline-flex flex-wrap items-center gap-2 font-display text-label-md text-on-surface-variant uppercase">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-error-container px-3 py-1 text-on-error-container">
                  <span className="h-2 w-2 rounded-full bg-error motion-safe:animate-pulse" />
                  En vivo
                </span>
                Pregunta {questionNumber} de {total} • {game.question_set_title}
              </span>
              <h1 className="font-display text-headline-lg-mobile text-on-surface md:text-display-lg">
                Clasificación actual
              </h1>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 rounded-full bg-primary-fixed px-4 py-2 text-on-primary-fixed md:rounded-xl md:bg-surface-container-lowest md:px-6 md:py-3 md:text-on-surface md:shadow-sm">
                <Icon name="groups" className="text-[24px] text-ink-primary" />
                <span className="flex flex-col">
                  <span className="hidden font-display text-label-sm text-on-surface-variant uppercase md:block">
                    Respondieron
                  </span>
                  <span className="font-display text-label-lg md:text-headline-sm">
                    {game.answered_count} / {game.participant_count}
                    <span className="md:hidden"> respondieron</span>
                  </span>
                </span>
              </div>
              <Button
                size="md"
                onClick={() => void goNext()}
                disabled={leaving}
                className="min-h-14 gap-2 px-8"
              >
                {isLast ? 'Ver resultados finales' : 'Siguiente pregunta'}
                <Icon
                  name={isLast ? 'emoji_events' : 'arrow_forward'}
                  className="text-[22px]"
                />
              </Button>
            </div>
          </section>

          <div className="grid grid-cols-1 items-start gap-4 md:gap-8 lg:grid-cols-12">
            <aside className="flex flex-col gap-4 md:gap-6 lg:order-last lg:col-span-4">
              <section className="flex items-center gap-4 rounded-xl bg-surface-container-low p-5 md:flex-col md:items-start md:bg-surface-container-lowest md:p-8 md:shadow-sm">
                <div className="relative grid h-20 w-20 shrink-0 place-items-center md:hidden">
                  <svg
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className="absolute inset-0 -rotate-90"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r={RING_RADIUS}
                      fill="none"
                      strokeWidth="10"
                      className="stroke-surface-container-high"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={RING_RADIUS}
                      fill="none"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={
                        RING_CIRCUMFERENCE * (1 - accuracy / 100)
                      }
                      className="stroke-ink-primary"
                    />
                  </svg>
                  <span className="font-display text-label-lg text-ink-primary">
                    {accuracy}%
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 md:w-full md:gap-3">
                  <span className="hidden font-display text-label-sm text-on-surface-variant uppercase tracking-wider md:block">
                    Resumen de la ronda
                  </span>
                  <span className="font-display text-title-lg text-on-surface md:text-display-lg md:text-ink-primary">
                    {accuracy}%
                    <span className="md:hidden"> precisión media</span>
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Precisión media del grupo en la pregunta {questionNumber}
                  </span>
                  <div
                    role="progressbar"
                    aria-label="Precisión media"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={accuracy}
                    className="hidden h-3 overflow-hidden rounded-full bg-surface-container-high md:block"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${accuracy}%` }}
                    />
                  </div>
                </div>
              </section>

              {climber && climb > 0 ? (
                <section className="hidden flex-col gap-2 rounded-xl bg-secondary-fixed p-8 text-on-secondary-fixed lg:flex">
                  <span className="inline-flex items-center gap-2 font-display text-label-md uppercase">
                    <Icon
                      name="local_fire_department"
                      className="text-[22px]"
                    />
                    Mayor ascenso
                  </span>
                  <span className="font-display text-headline-sm">
                    {climber.nickname} (+{climb})
                  </span>
                  <span className="font-body text-body-md">
                    Subió al puesto {climber.rank} en esta ronda.
                  </span>
                </section>
              ) : null}
            </aside>

            <section
              aria-labelledby="top-heading"
              className="flex flex-col gap-3 lg:col-span-8"
            >
              <div className="flex items-center justify-between gap-2 px-1 md:sr-only">
                <h2
                  id="top-heading"
                  className="font-display text-title-lg text-on-surface"
                >
                  Top {TOP_COUNT}
                </h2>
                <span className="font-display text-label-sm text-on-surface-variant">
                  Puntuación acumulada
                </span>
              </div>
              {leaderboard.length > 0 ? (
                <ol className="flex flex-col gap-3 md:gap-4">
                  {leaderboard.map((player) => (
                    <LeaderboardRow key={player.id} player={player} />
                  ))}
                </ol>
              ) : (
                <p className="rounded-xl bg-surface-container-lowest p-6 text-center font-body text-body-md text-on-surface-variant shadow-sm">
                  No quedan estudiantes en la sala.
                </p>
              )}
            </section>
          </div>
        </div>
      </main>

      <Toast message={error} />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
