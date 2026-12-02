import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnswerShapeIcon } from '../../components/game/AnswerShapeIcon'
import { answerStyles } from '../../components/game/answerStyles'
import { BlitzHeader } from '../../components/layout/BlitzHeader'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import {
  BLITZ_DEFAULT_TITLE,
  BLITZ_MAX_QUESTIONS,
  buildBlitzQuiz,
  clearBlitzDraft,
  createBlitzPin,
  emptyBlitzDraft,
  getPreviousBlitzPin,
  loadBlitzDraft,
  rememberBlitzPin,
  saveBlitzDraft,
  type BlitzDraft,
} from '../../data/blitzStore'
import { deleteLiveRoom, resetLiveRoom } from '../../data/liveRoom'
import {
  MIN_ANSWERS,
  PROMPT_MAX_LENGTH,
  TIME_LIMIT_OPTIONS,
  createEmptyQuestion,
  getQuestionIssue,
} from '../../data/quizStore'
import type { Question } from '../../data/types'
import { cn } from '../../lib/cn'

const ANSWER_MAX_LENGTH = 75

const shapeNames: Record<Question['options'][number]['shape'], string> = {
  triangle: 'triángulo',
  diamond: 'rombo',
  circle: 'círculo',
  square: 'cuadrado',
}

const steps = [
  { icon: 'edit_note', text: 'Escribe tus preguntas' },
  { icon: 'pin', text: 'Comparte el código' },
  { icon: 'sports_esports', text: 'Juega en vivo' },
]

export function BlitzBuilderPage() {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<BlitzDraft>(loadBlitzDraft)
  const [showErrors, setShowErrors] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [launching, setLaunching] = useState(false)

  useEffect(() => {
    saveBlitzDraft(draft)
  }, [draft])

  useEffect(() => {
    if (!launching) return
    const timer = window.setTimeout(() => {
      const previousPin = getPreviousBlitzPin()
      if (previousPin) deleteLiveRoom(previousPin)

      const pin = createBlitzPin()
      rememberBlitzPin(pin)
      resetLiveRoom(pin, buildBlitzQuiz(draft))
      navigate(`/blitz/salas/${pin}/espera`)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [launching, draft, navigate])

  const issues = draft.questions.map(getQuestionIssue)
  const invalidCount = issues.filter(Boolean).length
  const canAddMore = draft.questions.length < BLITZ_MAX_QUESTIONS

  function updateQuestion(id: string, patch: (question: Question) => Question) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.map((question) =>
        question.id === id ? patch(question) : question,
      ),
    }))
  }

  function addQuestion() {
    if (!canAddMore) return
    const question = createEmptyQuestion()
    setDraft((current) => ({
      ...current,
      questions: [...current.questions, question],
    }))
    window.setTimeout(() => {
      document.getElementById(`prompt-${question.id}`)?.focus()
    }, 0)
  }

  function removeQuestion(id: string) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.filter((question) => question.id !== id),
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (launching) return

    const firstInvalid = draft.questions.findIndex((_, index) => issues[index])
    if (firstInvalid !== -1) {
      setShowErrors(true)
      const card = document.getElementById(
        `question-${draft.questions[firstInvalid].id}`,
      )
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      card?.querySelector<HTMLElement>('textarea')?.focus({
        preventScroll: true,
      })
      return
    }

    setLaunching(true)
  }

  function resetDraft() {
    clearBlitzDraft()
    setDraft(emptyBlitzDraft())
    setShowErrors(false)
    setResetOpen(false)
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <BlitzHeader />

      <main className="flex flex-1 flex-col pt-16">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 md:gap-8 md:px-6 md:py-10"
        >
          <section className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-primary p-6 text-on-primary shadow-lg md:p-10">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-primary-container"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-6 bottom-6 hidden text-tertiary-fixed-dim md:block"
            >
              <Icon name="bolt" filled className="text-[88px]" />
            </span>
            <div className="relative flex flex-col gap-2 md:max-w-xl">
              <span className="font-display text-label-sm text-tertiary-fixed-dim uppercase tracking-widest">
                Partida al instante
              </span>
              <h1 className="font-display text-headline-lg-mobile font-extrabold md:text-display-lg">
                Modo Blitz
              </h1>
              <p className="font-body text-body-md text-on-primary-muted md:text-body-lg">
                Crea un cuestionario en segundos y juégalo en vivo sin iniciar
                sesión. Al terminar no se guarda nada.
              </p>
            </div>
            <ol className="relative grid grid-cols-1 gap-2 sm:grid-cols-3 md:max-w-2xl">
              {steps.map((step, index) => (
                <li
                  key={step.text}
                  className="flex items-center gap-2 rounded-lg bg-primary-container/70 px-3 py-2 font-display text-label-md"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-tertiary-fixed-dim text-label-sm font-bold text-on-tertiary-fixed">
                    {index + 1}
                  </span>
                  {step.text}
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-6">
            <label
              htmlFor="blitz-title"
              className="font-display text-label-md text-on-surface"
            >
              Título <span className="text-on-surface-variant">(opcional)</span>
            </label>
            <input
              id="blitz-title"
              value={draft.title}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              maxLength={60}
              placeholder={BLITZ_DEFAULT_TITLE}
              autoComplete="off"
              className="h-12 rounded-lg bg-surface-container-low px-4 font-display text-title-lg text-on-surface placeholder:text-outline"
            />
          </section>

          <section
            aria-labelledby="blitz-questions-heading"
            className="flex flex-col gap-4"
          >
            <div className="flex items-end justify-between gap-3">
              <h2
                id="blitz-questions-heading"
                className="font-display text-headline-sm text-on-surface"
              >
                Preguntas
              </h2>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {draft.questions.length} de {BLITZ_MAX_QUESTIONS}
              </span>
            </div>

            {draft.questions.map((question, index) => {
              const issue = showErrors ? issues[index] : null
              const errorId = `issue-${question.id}`

              return (
                <fieldset
                  key={question.id}
                  id={`question-${question.id}`}
                  aria-describedby={issue ? errorId : undefined}
                  className={cn(
                    'flex min-w-0 flex-col gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-6',
                    issue && 'ring-2 ring-ink-error',
                  )}
                >
                  <legend className="sr-only">Pregunta {index + 1}</legend>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-label-md text-ink-primary">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-fixed text-on-primary-fixed tabular-nums">
                        {index + 1}
                      </span>
                      Pregunta {index + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <label
                        className="sr-only"
                        htmlFor={`time-${question.id}`}
                      >
                        Tiempo para la pregunta {index + 1}
                      </label>
                      <span className="relative">
                        <Icon
                          name="timer"
                          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-on-surface-variant"
                        />
                        <select
                          id={`time-${question.id}`}
                          value={question.timeLimitSeconds}
                          onChange={(event) =>
                            updateQuestion(question.id, (current) => ({
                              ...current,
                              timeLimitSeconds: Number(event.target.value),
                            }))
                          }
                          className="h-11 rounded-lg bg-surface-container-low pr-3 pl-9 font-display text-label-md text-on-surface"
                        >
                          {TIME_LIMIT_OPTIONS.map((seconds) => (
                            <option key={seconds} value={seconds}>
                              {seconds} s
                            </option>
                          ))}
                        </select>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeQuestion(question.id)}
                        disabled={draft.questions.length === 1}
                        aria-label={`Eliminar pregunta ${index + 1}`}
                        className="grid h-11 w-11 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-error-container hover:text-ink-error disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Icon name="delete" className="text-[22px]" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`prompt-${question.id}`}
                      className="sr-only"
                    >
                      Enunciado de la pregunta {index + 1}
                    </label>
                    <textarea
                      id={`prompt-${question.id}`}
                      value={question.prompt}
                      onChange={(event) =>
                        updateQuestion(question.id, (current) => ({
                          ...current,
                          prompt: event.target.value,
                        }))
                      }
                      maxLength={PROMPT_MAX_LENGTH}
                      rows={2}
                      placeholder="Escribe la pregunta…"
                      className="resize-none rounded-lg bg-surface-container-low px-4 py-3 font-display text-title-lg text-on-surface placeholder:text-outline"
                    />
                    <span className="self-end font-body text-label-sm text-on-surface-variant tabular-nums">
                      {question.prompt.length}/{PROMPT_MAX_LENGTH}
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={`Respuestas de la pregunta ${index + 1}`}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3"
                  >
                    {question.options.map((option, optionIndex) => {
                      const style = answerStyles[option.color]
                      const label = `Respuesta ${optionIndex + 1} (${shapeNames[option.shape]} ${style.label.toLowerCase()})`

                      return (
                        <div
                          key={option.id}
                          className={cn(
                            'flex min-h-14 min-w-0 items-center gap-2 rounded-lg bg-surface-container-low p-1.5 pr-2',
                            option.isCorrect && 'ring-2 ring-ink-primary',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'grid h-11 w-11 shrink-0 place-items-center rounded-md',
                              style.tile,
                            )}
                          >
                            <AnswerShapeIcon
                              shape={option.shape}
                              filled
                              className="h-5 w-5"
                            />
                          </span>
                          <input
                            value={option.text}
                            onChange={(event) =>
                              updateQuestion(question.id, (current) => ({
                                ...current,
                                options: current.options.map((item) =>
                                  item.id === option.id
                                    ? { ...item, text: event.target.value }
                                    : item,
                                ),
                              }))
                            }
                            maxLength={ANSWER_MAX_LENGTH}
                            aria-label={label}
                            placeholder={`Respuesta ${optionIndex + 1}${optionIndex >= MIN_ANSWERS ? ' (opcional)' : ''}`}
                            className="min-w-0 flex-1 bg-transparent font-body text-body-md text-on-surface outline-none placeholder:text-outline"
                          />
                          <button
                            type="button"
                            role="radio"
                            aria-checked={Boolean(option.isCorrect)}
                            aria-label={`Marcar respuesta ${optionIndex + 1} como correcta`}
                            onClick={() =>
                              updateQuestion(question.id, (current) => ({
                                ...current,
                                options: current.options.map((item) => ({
                                  ...item,
                                  isCorrect: item.id === option.id,
                                })),
                              }))
                            }
                            className={cn(
                              'grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors',
                              option.isCorrect
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest',
                            )}
                          >
                            <Icon
                              name={
                                option.isCorrect
                                  ? 'check'
                                  : 'radio_button_unchecked'
                              }
                              className="text-[22px]"
                            />
                          </button>
                        </div>
                      )
                    })}
                  </div>

                  {issue ? (
                    <p
                      id={errorId}
                      role="alert"
                      className="flex items-center gap-1 font-body text-body-sm text-ink-error"
                    >
                      <Icon name="error" filled className="text-[18px]" />
                      {issue}
                    </p>
                  ) : null}
                </fieldset>
              )
            })}

            <Button
              type="button"
              variant="neutral"
              size="md"
              onClick={addQuestion}
              disabled={!canAddMore}
              className="min-h-14 gap-2 border-2 border-dashed border-outline-variant bg-transparent shadow-none"
            >
              <Icon name="add" className="text-[22px]" />
              {canAddMore
                ? 'Añadir pregunta'
                : `Máximo ${BLITZ_MAX_QUESTIONS} preguntas`}
            </Button>
          </section>

          <section className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-3 bg-surface/95 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] backdrop-blur md:static md:mx-0 md:flex-row md:items-center md:justify-between md:bg-transparent md:p-0 md:backdrop-blur-none">
            <p
              role="status"
              className={cn(
                'font-body text-body-sm',
                showErrors && invalidCount
                  ? 'text-ink-error'
                  : 'text-on-surface-variant',
              )}
            >
              {showErrors && invalidCount
                ? invalidCount === 1
                  ? 'Revisa 1 pregunta antes de lanzar.'
                  : `Revisa ${invalidCount} preguntas antes de lanzar.`
                : 'Cada pregunta necesita enunciado, 2 respuestas y una correcta.'}
            </p>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="neutral"
                size="md"
                onClick={() => setResetOpen(true)}
                disabled={launching}
                className="min-h-14 gap-2 md:min-h-12"
              >
                <Icon name="restart_alt" className="text-[20px]" />
                <span className="hidden sm:inline">Empezar de cero</span>
                <span className="sr-only sm:hidden">Empezar de cero</span>
              </Button>
              <Button
                type="submit"
                size="md"
                disabled={launching}
                className="min-h-14 flex-1 gap-2 md:min-h-12 md:flex-none md:px-8"
              >
                <Icon
                  name={launching ? 'progress_activity' : 'bolt'}
                  filled={!launching}
                  className={cn(
                    'text-[22px]',
                    launching && 'motion-safe:animate-spin',
                  )}
                />
                {launching ? 'Creando sala…' : 'Lanzar Blitz'}
              </Button>
            </div>
          </section>
        </form>
      </main>

      <TeacherFooter />

      <ConfirmDialog
        open={resetOpen}
        title="¿Empezar de cero?"
        description="Se borrarán el título y todas las preguntas de este Blitz."
        confirmLabel="Borrar todo"
        icon="restart_alt"
        confirmVariant="danger"
        onConfirm={resetDraft}
        onClose={() => setResetOpen(false)}
      />
    </div>
  )
}
