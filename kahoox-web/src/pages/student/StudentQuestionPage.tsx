import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnswerShapeIcon } from '../../components/game/AnswerShapeIcon'
import { answerStyles } from '../../components/game/answerStyles'
import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import {
  getCurrentStudent,
  getSecondsLeft,
  updateLiveRoom,
  useLiveRoom,
  useNow,
} from '../../data/liveRoom'
import { getFilledOptions } from '../../data/quizStore'
import { cn } from '../../lib/cn'
import { formatNumber } from '../../lib/format'

const SUBMIT_DELAY_MS = 600
const TIMEOUT_DELAY_MS = 1500
const WARNING_SECONDS = 5

export function StudentQuestionPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const now = useNow()
  const [player] = useState(getCurrentStudent)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [leaveOpen, setLeaveOpen] = useState(false)

  const question = room.quiz.questions[room.questionIndex]
  const secondsLeft = getSecondsLeft(room, now)
  const answer = room.answers[player.id]
  const alreadyAnswered = answer?.questionIndex === room.questionIndex
  const timedOut =
    room.phase === 'question' &&
    !selectedId &&
    !alreadyAnswered &&
    secondsLeft === 0

  useEffect(() => {
    if (!timedOut) return
    const id = window.setTimeout(
      () => navigate(`/estudiante/sala/${pin}/resultado`, { replace: true }),
      TIMEOUT_DELAY_MS,
    )
    return () => window.clearTimeout(id)
  }, [timedOut, navigate, pin])

  useEffect(() => {
    if (!selectedId) return
    const id = window.setTimeout(
      () => navigate(`/estudiante/sala/${pin}/enviada`, { replace: true }),
      SUBMIT_DELAY_MS,
    )
    return () => window.clearTimeout(id)
  }, [selectedId, navigate, pin])

  if (room.phase === 'waiting') {
    return <Navigate to={`/estudiante/sala/${pin}/espera`} replace />
  }
  if (room.phase === 'closed') {
    return <Navigate to={`/estudiante/sala/${pin}/espera`} replace />
  }
  if (room.phase === 'finished') {
    return <Navigate to={`/estudiante/sala/${pin}/clasificacion`} replace />
  }
  if (room.phase === 'leaderboard' && !selectedId) {
    return <Navigate to={`/estudiante/sala/${pin}/resultado`} replace />
  }
  if (alreadyAnswered && !selectedId) {
    return <Navigate to={`/estudiante/sala/${pin}/enviada`} replace />
  }
  if (!question) {
    return <Navigate to={`/estudiante/sala/${pin}/clasificacion`} replace />
  }

  const total = room.quiz.questions.length
  const options = getFilledOptions(question)
  const ratio = secondsLeft / question.timeLimitSeconds
  const isWarning = secondsLeft > 0 && secondsLeft <= WARNING_SECONDS
  const locked = Boolean(selectedId) || timedOut || room.questionClosed

  function choose(optionId: string) {
    if (locked) return
    setSelectedId(optionId)
    updateLiveRoom(pin, (current) => ({
      ...current,
      answers: {
        ...current.answers,
        [player.id]: {
          questionIndex: current.questionIndex,
          optionId,
          answeredAt: Date.now(),
        },
      },
    }))
  }

  function leaveRoom() {
    updateLiveRoom(pin, (current) => ({
      ...current,
      joinedPlayers: current.joinedPlayers.filter(
        (joined) => joined.id !== player.id,
      ),
    }))
    navigate('/estudiante/unirse')
  }

  return (
    <StudentGameLayout
      title="Pregunta en vivo"
      player={player}
      onBack={() => setLeaveOpen(true)}
      className="md:pt-24"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 md:gap-8">
        <section className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6 md:rounded-xl md:bg-surface-container-low md:px-8 md:py-5">
          <div className="flex items-center justify-between gap-3 md:contents">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed px-4 py-2 font-display text-label-lg text-on-primary-fixed tabular-nums">
                <span className="h-2 w-2 rounded-full bg-primary md:hidden" />
                {room.questionIndex + 1} / {total}
              </span>
              <span className="hidden items-center gap-2 rounded-full bg-surface-container-lowest px-3 py-1.5 font-display text-label-md text-on-surface md:inline-flex">
                <span className="h-2.5 w-2.5 rounded-full bg-error motion-safe:animate-pulse" />
                En vivo
              </span>
            </div>
            <span
              role="timer"
              aria-label={`${secondsLeft} segundos restantes`}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-headline-sm tabular-nums transition-colors md:order-last md:bg-transparent md:px-0',
                isWarning
                  ? 'bg-error text-on-error md:text-ink-error'
                  : 'bg-primary-container text-on-primary md:text-ink-primary',
              )}
            >
              <Icon name="timer" className="text-[24px]" />
              {secondsLeft} s
            </span>
          </div>
          <div
            aria-hidden="true"
            className="h-2.5 overflow-hidden rounded-full bg-surface-container-high md:ml-auto md:flex-1 md:max-w-md"
          >
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-300 ease-linear motion-reduce:transition-none',
                isWarning ? 'bg-error' : 'bg-primary',
              )}
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
        </section>

        <section className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-md md:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 hidden h-48 w-48 rounded-full bg-primary-fixed/40 md:block"
          />
          <div className="relative flex items-center justify-between gap-3">
            <span className="rounded-lg bg-secondary-fixed px-3 py-1.5 font-display text-label-md text-on-secondary-fixed">
              {room.quiz.subject} • {formatNumber(question.points)} pts
            </span>
            <span className="font-display text-label-md text-on-surface-variant md:text-label-sm md:uppercase md:tracking-widest">
              <span className="md:hidden">Elige una opción</span>
              <span className="hidden md:inline">Selección única</span>
            </span>
          </div>
          <h1 className="relative font-display text-headline-sm text-on-surface md:max-w-4xl md:text-display-lg">
            {question.prompt}
          </h1>
          {question.imageUrl ? (
            <img
              src={question.imageUrl}
              alt=""
              className="relative mx-auto max-h-52 rounded-lg object-contain"
            />
          ) : null}
        </section>

        {timedOut ? (
          <p
            role="alert"
            className="flex items-center justify-center gap-2 rounded-xl bg-error-container px-4 py-4 font-display text-title-lg text-on-error-container"
          >
            <Icon name="timer_off" className="text-[24px]" />
            ¡Se acabó el tiempo!
          </p>
        ) : null}
        {selectedId ? (
          <p
            role="status"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary-fixed px-4 py-4 font-display text-title-lg text-on-primary-fixed"
          >
            <Icon name="send" className="text-[24px]" />
            Enviando respuesta…
          </p>
        ) : null}

        <div
          role="group"
          aria-label="Opciones de respuesta"
          className="grid grid-cols-2 gap-3 md:gap-6"
        >
          {options.map((option) => {
            const style = answerStyles[option.color]
            const isSelected = selectedId === option.id

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => choose(option.id)}
                disabled={locked}
                aria-pressed={isSelected}
                className={cn(
                  'flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl px-3 py-5 text-center font-display text-title-lg transition-all md:min-h-44 md:flex-row md:justify-start md:gap-6 md:px-10 md:text-left md:text-headline-lg',
                  style.tile,
                  style.shadow,
                  !locked &&
                    'hover:brightness-105 active:translate-y-1 active:shadow-none',
                  locked && !isSelected && 'opacity-40',
                  isSelected &&
                    'ring-4 ring-ink-primary ring-offset-2 ring-offset-surface',
                  'disabled:cursor-default',
                )}
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center md:h-[4.5rem] md:w-[4.5rem] md:rounded-lg md:bg-black/15">
                  <AnswerShapeIcon
                    shape={option.shape}
                    filled
                    className="h-12 w-12 md:h-10 md:w-10"
                  />
                </span>
                <span className="break-words">{option.text}</span>
                {isSelected ? (
                  <Icon
                    name="check_circle"
                    filled
                    className="text-[28px] md:ml-auto"
                  />
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      <ConfirmDialog
        open={leaveOpen}
        title="¿Salir de la partida?"
        description="Si sales ahora, no podrás responder esta pregunta."
        confirmLabel="Salir"
        icon="logout"
        confirmVariant="danger"
        onConfirm={leaveRoom}
        onClose={() => setLeaveOpen(false)}
      />
    </StudentGameLayout>
  )
}
