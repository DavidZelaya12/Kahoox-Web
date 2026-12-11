import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AnswerTile } from '../../components/game/AnswerTile'
import { TimerRing } from '../../components/game/TimerRing'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EditorStatus } from '../../components/quiz/EditorStatus'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { getFilledOptions } from '../../data/quizStore'
import { toQuestion } from '../../lib/api/quizMapping'
import { cn } from '../../lib/cn'
import { formatNumber } from '../../lib/format'
import { secondsUntil, useNow } from '../../lib/live/clock'
import { useHostGame } from '../../lib/live/hostGameContext'
import { openProjector } from '../../lib/live/openProjector'

type PendingAction = 'close' | 'finish' | null

export function TeacherLivePage() {
  const navigate = useNavigate()
  const {
    code: pin,
    game,
    notFound,
    offsetMs,
    closeQuestion: closeOnServer,
    reveal,
    finish,
  } = useHostGame()
  const [pending, setPending] = useState<PendingAction>(null)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const now = useNow(game?.phase === 'question')

  if (notFound) {
    return (
      <EditorStatus
        kind="not-found"
        title="No encontramos esta sala"
        description="Puede que el código no sea correcto o que la sala se haya eliminado."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
      />
    )
  }
  if (!game) return <EditorStatus kind="loading" label="Cargando partida…" />
  if (game.phase === 'lobby') {
    return <Navigate to={`/docente/salas/${pin}/espera`} replace />
  }
  if (game.phase === 'finished' && !leaving) {
    return <Navigate to={`/docente/salas/${pin}/resultados`} replace />
  }
  if (!game.current_question) {
    return <EditorStatus kind="loading" label="Abriendo pregunta…" />
  }

  const question = toQuestion(game.current_question, 0)
  const questionNumber = (game.current_index ?? 0) + 1
  const total = game.question_count
  const secondsLeft = secondsUntil(game.deadline, offsetMs, now)
  const closed = game.phase !== 'question'
  const options = getFilledOptions(question)
  const counts = new Map(
    game.option_counts.map((option) => [
      String(option.option_id),
      option.count,
    ]),
  )
  const stats = {
    answered: game.answered_count,
    total: Math.max(game.participant_count, game.answered_count),
  }

  function fail(message: string) {
    setLeaving(false)
    setError(message)
    window.setTimeout(() => setError(null), 2600)
  }

  async function closeQuestion() {
    setPending(null)
    try {
      await closeOnServer()
    } catch {
      fail('No se pudo cerrar la pregunta. Inténtalo de nuevo.')
    }
  }

  async function showLeaderboard() {
    setLeaving(true)
    try {
      if (game?.phase !== 'reveal') await reveal()
      navigate(`/docente/salas/${pin}/clasificacion`)
    } catch {
      fail('No se pudo mostrar la clasificación. Inténtalo de nuevo.')
    }
  }

  async function finishGame() {
    setPending(null)
    setLeaving(true)
    try {
      await finish()
      navigate(`/docente/salas/${pin}/resultados`)
    } catch {
      fail('No se pudo finalizar la partida. Inténtalo de nuevo.')
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="flex items-center justify-between gap-4 rounded-xl bg-surface-container-low p-4 md:grid md:grid-cols-3 md:bg-surface-container-lowest md:p-8 md:shadow-sm">
            <div className="flex min-w-0 flex-col gap-1 md:gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="red" className="px-2.5">
                  <span className="h-2 w-2 rounded-full bg-error motion-safe:animate-pulse" />
                  En vivo
                </Badge>
                <span className="hidden font-display text-label-md text-on-surface-variant md:inline">
                  Control en vivo · Sala {pin.slice(0, 3)} {pin.slice(3)}
                </span>
                <span className="font-display text-label-md text-on-surface-variant md:hidden">
                  Pregunta {questionNumber} de {total}
                </span>
              </div>
              <h1 className="hidden font-display text-headline-md text-on-surface md:block">
                Pregunta {questionNumber} de {total}
              </h1>
              <p
                aria-live="polite"
                className="flex items-center gap-1.5 font-display text-title-lg text-on-surface md:hidden"
              >
                <Icon name="group" className="text-[22px] text-ink-primary" />
                {stats.answered} / {stats.total} respuestas
              </p>
            </div>

            <div className="flex justify-center">
              {closed ? (
                <span className="grid h-20 w-20 place-items-center rounded-full bg-surface-container-high text-center font-display text-label-md text-on-surface-variant md:h-28 md:w-28">
                  <span>
                    <Icon name="lock" className="block text-[24px]" />
                    Cerrada
                  </span>
                </span>
              ) : (
                <>
                  <TimerRing
                    secondsLeft={secondsLeft}
                    totalSeconds={question.timeLimitSeconds}
                    size="sm"
                    className="md:hidden"
                  />
                  <TimerRing
                    secondsLeft={secondsLeft}
                    totalSeconds={question.timeLimitSeconds}
                    className="hidden md:grid"
                  />
                </>
              )}
            </div>

            <div className="hidden flex-col items-end gap-3 md:flex">
              <p
                aria-live="polite"
                className="flex items-center gap-2 font-display text-headline-sm text-on-surface"
              >
                <Icon name="group" className="text-[24px] text-ink-primary" />
                {stats.answered} / {stats.total} respuestas
              </p>
              <div
                role="progressbar"
                aria-label="Respuestas recibidas"
                aria-valuemin={0}
                aria-valuemax={stats.total}
                aria-valuenow={stats.answered}
                className="h-3 w-full max-w-sm overflow-hidden rounded-full bg-surface-container-high"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{
                    width: `${stats.total ? (stats.answered / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-[0_4px_0_0_var(--color-primary-shade)] md:items-center md:p-10 md:text-center md:shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="purple" className="md:uppercase">
                Opción múltiple
              </Badge>
              <span className="font-display text-label-md text-on-surface-variant">
                Hasta {formatNumber(game.base_points ?? 1000)} pts
              </span>
            </div>
            <p className="font-display text-headline-sm text-on-surface md:max-w-4xl md:text-headline-lg">
              {question.prompt}
            </p>
            {question.imageUrl ? (
              <img
                src={question.imageUrl}
                alt=""
                className="mx-auto max-h-56 rounded-lg object-contain"
              />
            ) : null}
          </section>

          <section
            aria-label="Respuestas"
            className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6"
          >
            {options.map((option) => (
              <AnswerTile
                key={option.id}
                option={option}
                size="lg"
                showCorrect={closed}
                dimmed={closed && !option.isCorrect}
                trailing={
                  <span
                    aria-label={`${counts.get(option.id) ?? 0} respuestas`}
                    className="grid h-10 min-w-10 place-items-center rounded-full bg-black/15 px-2 font-display text-label-lg tabular-nums"
                  >
                    {counts.get(option.id) ?? 0}
                  </span>
                }
              />
            ))}
          </section>

          {closed ? (
            <p
              role="status"
              className="flex items-center justify-center gap-2 rounded-lg bg-success-container px-4 py-3 text-center font-display text-label-lg text-on-success-container"
            >
              <Icon name="check_circle" filled className="text-[22px]" />
              Respuesta correcta:{' '}
              {options.find((option) => option.isCorrect)?.text}
            </p>
          ) : null}

          <section className="grid grid-cols-2 gap-3 md:flex md:items-center md:justify-between md:rounded-xl md:bg-surface-container-low md:p-6">
            <Button
              variant="danger"
              size="md"
              onClick={() => setPending('finish')}
              disabled={leaving}
              className="order-last col-span-2 min-h-14 gap-2 md:order-none md:col-span-1"
            >
              <Icon name="stop_circle" className="text-[22px]" />
              Finalizar sala
            </Button>
            <div className="col-span-2 grid grid-cols-2 gap-3 md:flex">
              <Button
                variant="neutral"
                size="md"
                onClick={() => openProjector(pin)}
                className="hidden min-h-14 gap-2 px-4 whitespace-nowrap md:inline-flex"
              >
                <Icon name="cast" className="text-[22px]" />
                Proyectar
              </Button>
              <Button
                variant="neutral"
                size="md"
                onClick={() => setPending('close')}
                disabled={closed || leaving}
                className="min-h-14 gap-2 px-3"
              >
                <Icon name="lock_clock" className="text-[22px]" />
                Cerrar pregunta
              </Button>
              <Button
                size="md"
                onClick={() => void showLeaderboard()}
                disabled={leaving}
                className={cn('min-h-14 gap-2 px-6')}
              >
                Siguiente
                <Icon name="arrow_forward" className="text-[22px]" />
              </Button>
            </div>
          </section>
        </div>
      </main>

      <ConfirmDialog
        open={pending === 'close'}
        title="¿Cerrar la pregunta?"
        description="Nadie más podrá responder y se mostrará la respuesta correcta."
        confirmLabel="Cerrar pregunta"
        icon="lock_clock"
        onConfirm={() => void closeQuestion()}
        onClose={() => setPending(null)}
      />
      <ConfirmDialog
        open={pending === 'finish'}
        title="¿Finalizar la partida?"
        description="Se terminará la sala para todos y verás los resultados finales."
        confirmLabel="Finalizar"
        icon="stop_circle"
        confirmVariant="danger"
        onConfirm={() => void finishGame()}
        onClose={() => setPending(null)}
      />

      <Toast message={error} />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
