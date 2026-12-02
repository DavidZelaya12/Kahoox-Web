import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnswerShapeIcon } from '../../components/game/AnswerShapeIcon'
import { AnswerTile } from '../../components/game/AnswerTile'
import { answerStyles } from '../../components/game/answerStyles'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import {
  createEmptyQuestion,
  getFilledOptions,
  getQuiz,
  MIN_ANSWERS,
  PROMPT_MAX_LENGTH,
  saveQuiz,
  TIME_LIMIT_OPTIONS,
} from '../../data/quizStore'
import type { AnswerColor, Question } from '../../data/types'
import { cn } from '../../lib/cn'
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  resizeImage,
} from '../../lib/image'

const ANSWER_MAX_LENGTH = 75

type Errors = {
  prompt?: string
  answers?: string
  image?: string
  storage?: string
}

const answerFieldStyles: Record<AnswerColor, string> = {
  red: 'md:bg-answer-red md:text-white md:shadow-[0_4px_0_0_var(--color-answer-red-shade)]',
  blue: 'md:bg-answer-blue md:text-white md:shadow-[0_4px_0_0_var(--color-answer-blue-shade)]',
  amber:
    'md:bg-answer-amber md:text-on-tertiary-fixed md:shadow-[0_4px_0_0_var(--color-answer-amber-shade)]',
  green:
    'md:bg-answer-green md:text-white md:shadow-[0_4px_0_0_var(--color-answer-green-shade)]',
}

const shapeNames = {
  triangle: 'triángulo',
  diamond: 'rombo',
  circle: 'círculo',
  square: 'cuadrado',
}

export function QuestionEditorRoute() {
  const { quizId = '', questionId = 'nueva' } = useParams()
  return (
    <QuestionEditorPage
      key={`${quizId}/${questionId}`}
      quizId={quizId}
      questionId={questionId}
    />
  )
}

function QuestionEditorPage({
  quizId,
  questionId,
}: {
  quizId: string
  questionId: string
}) {
  const navigate = useNavigate()
  const [quiz] = useState(() => getQuiz(quizId))
  const isNew = questionId === 'nueva'
  const existingIndex =
    quiz?.questions.findIndex((item) => item.id === questionId) ?? -1
  const [original] = useState<Question | undefined>(() =>
    isNew ? createEmptyQuestion() : quiz?.questions[existingIndex],
  )
  const [question, setQuestion] = useState<Question | undefined>(original)
  const [errors, setErrors] = useState<Errors>({})
  const [previewOpen, setPreviewOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [processingImage, setProcessingImage] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const promptRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const editorHref = `/docente/cuestionarios/${quizId}`

  if (!quiz || !question || !original) {
    return (
      <div className="flex min-h-svh flex-col bg-surface">
        <TeacherHeader active="cuestionarios" />
        <main className="flex flex-1 items-center justify-center px-4 pt-16 pb-28 md:pb-0">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
            <Icon name="search_off" className="text-[40px] text-ink-primary" />
            <h1 className="font-display text-headline-sm text-on-surface">
              No encontramos esta pregunta
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Puede que se haya eliminado del cuestionario.
            </p>
            <Link
              to={quiz ? editorHref : '/docente'}
              className={buttonStyles({ size: 'md', className: 'mt-2 gap-2' })}
            >
              <Icon name="arrow_back" className="text-[20px]" />
              {quiz ? 'Volver al cuestionario' : 'Volver a mis cuestionarios'}
            </Link>
          </div>
        </main>
        <TeacherFooter />
        <TeacherBottomNav active="cuestionarios" />
      </div>
    )
  }

  const current = question
  const currentQuiz = quiz
  const number = isNew ? quiz.questions.length + 1 : existingIndex + 1
  const isDirty = JSON.stringify(current) !== JSON.stringify(original)
  const filledOptions = getFilledOptions(current)

  function patch(changes: Partial<Question>) {
    setQuestion({ ...current, ...changes })
  }

  function updateOption(optionId: string, text: string) {
    patch({
      options: current.options.map((option) =>
        option.id === optionId ? { ...option, text } : option,
      ),
    })
    if (errors.answers) setErrors({ ...errors, answers: undefined })
  }

  function markCorrect(optionId: string) {
    patch({
      options: current.options.map((option) => ({
        ...option,
        isCorrect: option.id === optionId,
      })),
    })
    if (errors.answers) setErrors({ ...errors, answers: undefined })
  }

  async function handleFile(file: File | undefined) {
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErrors({ ...errors, image: 'Usa una imagen PNG, JPG o GIF.' })
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors({ ...errors, image: 'La imagen supera los 5 MB.' })
      return
    }

    setProcessingImage(true)
    try {
      const imageUrl = await resizeImage(file)
      setQuestion((value) => (value ? { ...value, imageUrl } : value))
      setErrors((value) => ({ ...value, image: undefined }))
    } catch {
      setErrors((value) => ({
        ...value,
        image: 'No pudimos leer la imagen. Prueba con otro archivo.',
      }))
    } finally {
      setProcessingImage(false)
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragOver(false)
    void handleFile(event.dataTransfer.files[0])
  }

  function validate(): Errors {
    const next: Errors = {}
    const correct = current.options.find((option) => option.isCorrect)

    if (!current.prompt.trim()) {
      next.prompt = 'Escribe el enunciado de la pregunta.'
    }

    if (filledOptions.length < MIN_ANSWERS) {
      next.answers = 'Escribe al menos 2 respuestas.'
    } else if (!correct) {
      next.answers = 'Marca cuál es la respuesta correcta.'
    } else if (!correct.text.trim()) {
      next.answers = 'La respuesta marcada como correcta está vacía.'
    }

    return next
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = validate()
    setErrors(next)

    if (next.prompt) {
      promptRef.current?.focus()
      return
    }
    if (next.answers) {
      document.getElementById('answers-heading')?.scrollIntoView({
        block: 'center',
      })
      return
    }

    const cleaned: Question = {
      ...current,
      prompt: current.prompt.trim(),
      options: current.options.map((option) => ({
        ...option,
        text: option.text.trim(),
      })),
    }
    const questions = isNew
      ? [...currentQuiz.questions, cleaned]
      : currentQuiz.questions.map((item) =>
          item.id === cleaned.id ? cleaned : item,
        )

    try {
      saveQuiz({ ...currentQuiz, questions })
    } catch {
      setErrors({
        storage:
          'No hay espacio para guardar la imagen en esta demo. Quita la imagen o usa una más ligera.',
      })
      return
    }

    navigate(editorHref, {
      state: {
        toast: isNew ? 'Pregunta añadida.' : 'Pregunta guardada.',
        selectId: cleaned.id,
      },
    })
  }

  function handleBack() {
    if (isDirty) setLeaveOpen(true)
    else navigate(editorHref)
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-8 lg:px-8"
        >
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex w-fit items-center gap-1 rounded-lg py-1 font-display text-label-md text-on-surface-variant transition-colors hover:text-ink-primary"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            <span className="max-w-[60vw] truncate">
              {quiz.title || 'Cuestionario sin título'}
            </span>
          </button>

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="hidden font-display text-label-sm text-ink-primary uppercase tracking-widest md:block">
                Pregunta {number} · {isNew ? 'Nueva' : 'Edición'}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant="purple" className="md:hidden">
                  Pregunta {number}
                </Badge>
                <h1 className="font-display text-headline-sm text-on-surface md:text-display-lg-mobile lg:text-display-lg">
                  Editor de pregunta
                </h1>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="neutral"
                size="md"
                onClick={() => setPreviewOpen(true)}
                className="min-h-12 flex-1 gap-2 md:min-h-14 md:flex-none md:px-6"
              >
                <Icon name="visibility" className="text-[20px]" />
                Vista previa
              </Button>
              <Button
                type="submit"
                size="md"
                className="hidden min-h-14 gap-2 px-8 md:inline-flex"
              >
                <Icon name="save" className="text-[20px]" />
                Guardar pregunta
              </Button>
            </div>
          </div>

          {errors.storage ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-error-container px-4 py-3 font-display text-label-md text-on-error-container"
            >
              <Icon name="error" className="text-[20px]" />
              {errors.storage}
            </p>
          ) : null}

          <div className="grid grid-cols-1 items-start gap-4 md:gap-6 lg:grid-cols-12">
            <section className="flex flex-col lg:col-span-8 lg:row-start-1 gap-3 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:gap-4 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="question-prompt"
                  className="font-display text-label-lg text-on-surface"
                >
                  Texto de la pregunta
                </label>
                <span
                  className={cn(
                    'font-display text-label-sm',
                    current.prompt.length >= PROMPT_MAX_LENGTH
                      ? 'text-ink-error'
                      : 'text-on-surface-variant',
                  )}
                  aria-live="polite"
                >
                  {current.prompt.length}/{PROMPT_MAX_LENGTH}
                </span>
              </div>
              <textarea
                ref={promptRef}
                id="question-prompt"
                value={current.prompt}
                maxLength={PROMPT_MAX_LENGTH}
                rows={3}
                onChange={(event) => {
                  patch({ prompt: event.target.value })
                  if (errors.prompt) setErrors({ ...errors, prompt: undefined })
                }}
                placeholder="Escribe aquí tu pregunta para la clase…"
                aria-invalid={errors.prompt ? true : undefined}
                aria-describedby={
                  errors.prompt ? 'question-prompt-error' : undefined
                }
                className={cn(
                  'min-h-28 w-full resize-none rounded-xl bg-surface-container-low px-4 py-3 font-display text-title-lg text-on-surface outline-none transition-colors placeholder:text-outline focus:bg-surface-container md:min-h-40 md:px-6 md:py-5 md:text-headline-sm',
                  errors.prompt && 'ring-2 ring-ink-error',
                )}
              />
              {errors.prompt ? (
                <p
                  id="question-prompt-error"
                  className="flex items-center gap-1 font-body text-body-sm text-ink-error"
                >
                  <Icon name="error" className="text-[16px]" />
                  {errors.prompt}
                </p>
              ) : null}
            </section>
            <section className="flex flex-col lg:col-span-4 lg:col-start-9 lg:row-start-1 gap-3 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-label-lg text-on-surface">
                  Imagen de la pregunta
                </h2>
                <Badge>Opcional</Badge>
              </div>

              {current.imageUrl ? (
                <div className="flex flex-col gap-3">
                  <img
                    src={current.imageUrl}
                    alt="Vista previa de la imagen de la pregunta"
                    className="max-h-56 w-full rounded-lg bg-surface-container-low object-contain"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="neutral"
                      size="md"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2 px-3"
                    >
                      <Icon name="sync" className="text-[20px]" />
                      Cambiar
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      onClick={() => patch({ imageUrl: undefined })}
                      className="gap-2 px-3"
                    >
                      <Icon name="delete" className="text-[20px]" />
                      Quitar
                    </Button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="question-image"
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDragOver(true)
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={cn(
                    'flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:outline-3 focus-within:outline-primary-container md:min-h-52',
                    dragOver
                      ? 'border-ink-primary bg-primary-fixed/50'
                      : 'border-outline-variant bg-surface-container-low hover:bg-surface-container',
                  )}
                >
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-primary-fixed text-on-primary-fixed">
                    <Icon
                      name={
                        processingImage
                          ? 'progress_activity'
                          : 'add_photo_alternate'
                      }
                      className={cn(
                        'text-[26px]',
                        processingImage &&
                          'animate-spin motion-reduce:animate-none',
                      )}
                    />
                  </span>
                  <span className="font-display text-label-lg text-ink-primary">
                    {processingImage ? 'Procesando…' : 'Subir imagen'}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Arrastra o toca para elegir · PNG, JPG o GIF hasta 5 MB
                  </span>
                </label>
              )}
              <input
                ref={fileInputRef}
                id="question-image"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                className="sr-only"
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  void handleFile(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
              {errors.image ? (
                <p
                  role="alert"
                  className="flex items-center gap-1 font-body text-body-sm text-ink-error"
                >
                  <Icon name="error" className="text-[16px]" />
                  {errors.image}
                </p>
              ) : null}
            </section>
            <section className="flex flex-col lg:col-span-4 lg:col-start-9 lg:row-start-2 gap-3 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:p-6">
              <h2
                id="time-heading"
                className="flex items-center gap-2 font-display text-label-lg text-on-surface"
              >
                <Icon name="timer" className="text-[22px] text-ink-primary" />
                Tiempo límite
              </h2>
              <div
                role="radiogroup"
                aria-labelledby="time-heading"
                className="grid grid-cols-4 gap-2"
              >
                {TIME_LIMIT_OPTIONS.map((seconds) => {
                  const isActive = current.timeLimitSeconds === seconds
                  return (
                    <button
                      key={seconds}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => patch({ timeLimitSeconds: seconds })}
                      className={cn(
                        'min-h-12 rounded-lg font-display text-label-lg transition-all md:rounded-full',
                        isActive
                          ? 'bg-primary text-on-primary shadow-[0_3px_0_0_var(--color-primary-shade)] md:shadow-none'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high',
                      )}
                    >
                      {seconds} s
                    </button>
                  )
                })}
              </div>
            </section>
            <section
              aria-labelledby="answers-heading"
              className="flex flex-col gap-3 md:gap-4 lg:col-span-8 lg:row-span-2 lg:row-start-2"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-1">
                <h2
                  id="answers-heading"
                  className="font-display text-label-lg text-on-surface md:text-headline-sm"
                >
                  Opciones de respuesta
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Marca la correcta · 3 y 4 son opcionales
                </p>
              </div>

              <div
                role="radiogroup"
                aria-labelledby="answers-heading"
                aria-describedby={errors.answers ? 'answers-error' : undefined}
                className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-4"
              >
                {current.options.map((option, index) => {
                  const style = answerStyles[option.color]
                  const label = `Respuesta ${index + 1} (${shapeNames[option.shape]} ${style.label.toLowerCase()})`

                  return (
                    <div
                      key={option.id}
                      className={cn(
                        'flex min-h-16 items-center gap-3 rounded-xl bg-surface-container-lowest p-2 shadow-sm md:min-h-24 md:gap-4 md:p-4',
                        answerFieldStyles[option.color],
                        option.isCorrect &&
                          'ring-2 ring-ink-primary md:ring-4 md:ring-white/70',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid h-12 w-12 shrink-0 place-items-center rounded-lg md:h-14 md:w-14 md:bg-black/15 md:text-current md:shadow-none',
                          style.tile,
                          style.shadow,
                        )}
                      >
                        <AnswerShapeIcon
                          shape={option.shape}
                          filled
                          className="h-6 w-6 md:h-7 md:w-7"
                        />
                      </span>
                      <input
                        value={option.text}
                        onChange={(event) =>
                          updateOption(option.id, event.target.value)
                        }
                        maxLength={ANSWER_MAX_LENGTH}
                        aria-label={label}
                        placeholder={`Respuesta ${index + 1}${index >= MIN_ANSWERS ? ' (opcional)' : ''}`}
                        className="min-w-0 flex-1 bg-transparent font-body text-body-lg text-on-surface outline-none placeholder:text-outline md:font-display md:text-title-lg md:text-current md:placeholder:text-current md:placeholder:opacity-70"
                      />
                      <button
                        type="button"
                        role="radio"
                        aria-checked={Boolean(option.isCorrect)}
                        aria-label={`Marcar respuesta ${index + 1} como correcta`}
                        onClick={() => markCorrect(option.id)}
                        className={cn(
                          'grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors md:h-12 md:w-12',
                          option.isCorrect
                            ? 'bg-primary text-on-primary md:bg-white md:text-on-surface'
                            : 'bg-surface-container text-transparent hover:bg-surface-container-high md:bg-black/15 md:text-current md:hover:bg-black/25',
                        )}
                      >
                        <Icon
                          name={
                            option.isCorrect
                              ? 'check'
                              : 'radio_button_unchecked'
                          }
                          className="text-[24px]"
                        />
                      </button>
                    </div>
                  )
                })}
              </div>
              {errors.answers ? (
                <p
                  id="answers-error"
                  role="alert"
                  className="flex items-center gap-1 px-1 font-body text-body-sm text-ink-error"
                >
                  <Icon name="error" className="text-[16px]" />
                  {errors.answers}
                </p>
              ) : null}
            </section>
          </div>

          <Button
            type="submit"
            fullWidth
            className="gap-2 md:hidden"
          >
            <Icon name="save" className="text-[20px]" />
            Guardar pregunta
          </Button>
        </form>
      </main>

      <Modal
        open={previewOpen}
        title="Vista previa del estudiante"
        onClose={() => setPreviewOpen(false)}
      >
        <div className="flex flex-col gap-4 rounded-xl bg-surface-container-low p-4 md:p-6">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="purple">
              Pregunta {number} de {Math.max(quiz.questions.length, number)}
            </Badge>
            <Badge>
              <Icon name="timer" className="text-[14px]" />
              {current.timeLimitSeconds} s
            </Badge>
          </div>
          <p className="text-center font-display text-title-lg text-on-surface md:text-headline-sm">
            {current.prompt || (
              <span className="text-outline italic">
                Pregunta sin enunciado
              </span>
            )}
          </p>
          {current.imageUrl ? (
            <img
              src={current.imageUrl}
              alt=""
              className="mx-auto max-h-48 rounded-lg object-contain"
            />
          ) : null}
          {filledOptions.length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filledOptions.map((option) => (
                <AnswerTile key={option.id} option={option} showCorrect />
              ))}
            </div>
          ) : (
            <p className="text-center font-body text-body-sm text-on-surface-variant">
              Escribe las respuestas para verlas aquí.
            </p>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={leaveOpen}
        title="¿Descartar cambios?"
        description="Tienes cambios sin guardar en esta pregunta. Si sales ahora, se perderán."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        icon="edit_off"
        confirmVariant="danger"
        onConfirm={() => navigate(editorHref)}
        onClose={() => setLeaveOpen(false)}
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
