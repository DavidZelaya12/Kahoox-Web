import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import { Icon } from '../../components/ui/Icon'
import {
  getCurrentStudent,
  getSecondsLeft,
  useLiveRoom,
  useNow,
} from '../../data/liveRoom'

export function StudentSubmittedPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const now = useNow()
  const [player] = useState(getCurrentStudent)

  const question = room.quiz.questions[room.questionIndex]
  const secondsLeft = getSecondsLeft(room, now)
  const answer = room.answers[player.id]
  const answeredCurrent = answer?.questionIndex === room.questionIndex
  const questionOver =
    room.phase === 'leaderboard' ||
    (room.phase === 'question' && secondsLeft === 0)

  useEffect(() => {
    if (questionOver && answeredCurrent) {
      navigate(`/estudiante/sala/${pin}/resultado`, { replace: true })
    }
  }, [questionOver, answeredCurrent, navigate, pin])

  if (room.phase === 'waiting' || room.phase === 'closed') {
    return <Navigate to={`/estudiante/sala/${pin}/espera`} replace />
  }
  if (room.phase === 'finished') {
    return <Navigate to={`/estudiante/sala/${pin}/clasificacion`} replace />
  }
  if (!answeredCurrent) {
    return <Navigate to={`/estudiante/sala/${pin}/pregunta`} replace />
  }

  const totalSeconds = question?.timeLimitSeconds ?? 1
  const ratio = secondsLeft / totalSeconds

  return (
    <StudentGameLayout title="Pregunta en vivo" player={player}>
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 md:gap-10">
        <span className="hidden items-center gap-2 rounded-full bg-primary-fixed px-5 py-2 font-display text-label-lg text-on-primary-fixed md:inline-flex">
          <span className="h-2.5 w-2.5 rounded-full bg-primary motion-safe:animate-pulse" />
          En vivo • Sala {pin.slice(0, 3)} {pin.slice(3)}
        </span>

        <section className="relative flex w-full flex-col items-center gap-5 overflow-hidden rounded-xl bg-surface-container-lowest px-6 py-8 text-center shadow-lg md:gap-6 md:px-14 md:py-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 hidden h-64 w-64 rounded-full bg-surface-container-low md:block"
          />
          <span className="relative grid h-24 w-24 place-items-center rounded-full bg-primary-fixed md:h-28 md:w-28 md:bg-primary/20">
            <span className="grid h-20 w-20 place-items-center rounded-full text-ink-primary md:h-24 md:w-24 md:bg-primary md:text-on-primary md:shadow-lg">
              <Icon name="check_circle" className="text-[56px] md:hidden" />
              <Icon
                name="check"
                className="hidden text-[52px] md:inline-block"
              />
            </span>
          </span>

          <div className="relative flex flex-col gap-2" role="status">
            <h1 className="font-display text-headline-lg-mobile text-on-surface md:text-display-lg">
              Respuesta enviada
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Esperando a que termine el tiempo…
            </p>
          </div>

          <div className="relative flex w-full flex-col gap-4 md:rounded-xl md:bg-surface-container md:p-6">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low px-5 py-4 md:bg-transparent md:p-0">
              <span className="inline-flex items-center gap-2 font-display text-label-lg text-on-surface-variant">
                <Icon
                  name="timer"
                  className="text-[24px] text-ink-primary md:text-on-surface-variant"
                />
                Tiempo restante
              </span>
              <span
                role="timer"
                aria-label={`${secondsLeft} segundos restantes`}
                className="rounded-full bg-primary px-5 py-1.5 font-display text-headline-sm text-on-primary tabular-nums md:bg-transparent md:p-0 md:text-headline-lg md:text-ink-primary"
              >
                {secondsLeft} s
              </span>
            </div>
            <div
              aria-hidden="true"
              className="h-3 overflow-hidden rounded-full bg-surface-container-high"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-linear motion-reduce:transition-none"
                style={{ width: `${ratio * 100}%` }}
              />
            </div>
          </div>

          <p className="relative hidden items-center gap-2 font-body text-body-md text-on-surface-variant md:flex">
            <Icon name="verified_user" className="text-[20px] text-ink-primary" />
            Tu respuesta está segura. Los resultados aparecerán pronto.
          </p>
        </section>

        <aside className="flex w-full items-center gap-4 rounded-xl bg-surface-container p-5 md:hidden">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-secondary-fixed text-on-secondary-fixed">
            <Icon name="bolt" className="text-[24px]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-label-lg text-on-surface">
              Tu respuesta está segura
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Los resultados aparecerán pronto
            </span>
          </div>
          <Icon
            name="hourglass_top"
            filled
            className="text-[24px] text-on-surface"
          />
        </aside>
      </div>
    </StudentGameLayout>
  )
}
