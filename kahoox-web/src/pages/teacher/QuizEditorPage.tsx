import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import type { KeyedMutator } from 'swr'
import { AnswerTile } from '../../components/game/AnswerTile'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Icon } from '../../components/ui/Icon'
import { Toast } from '../../components/ui/Toast'
import { CoverPicker } from '../../components/quiz/CoverPicker'
import { EditorStatus } from '../../components/quiz/EditorStatus'
import {
  getFilledOptions,
  getQuestionIssue,
  MIN_QUESTIONS_TO_PUBLISH,
} from '../../data/quizStore'
import type { Question } from '../../data/types'
import { ApiError } from '../../lib/api/http'
import { describeQuestionSetError } from '../../lib/api/questionSetErrors'
import { questionSetsApi } from '../../lib/api/questionSets'
import {
  DEFAULT_QUIZ_TITLE,
  MIN_QUIZ_TITLE_LENGTH,
  parseApiId,
  toQuiz,
} from '../../lib/api/quizMapping'
import type { QuestionSetDetailOut } from '../../lib/api/types'
import { useQuestionSet } from '../../lib/api/useQuestionSets'
import { cn } from '../../lib/cn'
import { getCoverOption } from '../../data/coverCatalog'
import { setCoverKey, useCoverKey } from '../../lib/quizCovers'

const TOAST_DURATION_MS = 2600

type QuestionRowProps = {
  question: Question
  index: number
  total: number
  isSelected: boolean
  isExpanded: boolean
  isDragging: boolean
  editHref: string
  onSelect: () => void
  onToggle: () => void
  onDuplicate: () => void
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
  onDragStart: () => void
  onDragEnd: () => void
  onDrop: () => void
}

type QuizDetailFieldProps = {
  label: string
  name: string
  placeholder: string
  maxLength: number
  value: string
  onChange: (value: string) => void
  onRevert: () => void
}

/** Campo opcional del cuestionario (se guarda con «Guardar cambios»). */
function QuizDetailField({
  label,
  name,
  placeholder,
  maxLength,
  value,
  onChange,
  onRevert,
}: QuizDetailFieldProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="font-display text-label-sm text-on-surface-variant">
        {label}
      </span>
      <input
        name={name}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onChange(event.target.value)
        }
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Escape') onRevert()
        }}
        className="h-10 w-full min-w-0 rounded-lg bg-surface-container-low px-3 font-body text-body-md text-on-surface transition-colors placeholder:text-outline focus:bg-surface-container focus:outline-none"
      />
    </label>
  )
}

function QuestionRow({
  question,
  index,
  total,
  isSelected,
  isExpanded,
  isDragging,
  editHref,
  onSelect,
  onToggle,
  onDuplicate,
  onDelete,
  onMove,
  onDragStart,
  onDragEnd,
  onDrop,
}: QuestionRowProps) {
  const number = index + 1
  const issue = getQuestionIssue(question)
  const detailsId = `question-${question.id}-details`

  function handleHandleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowUp' && index > 0) {
      event.preventDefault()
      onMove(-1)
    }
    if (event.key === 'ArrowDown' && index < total - 1) {
      event.preventDefault()
      onMove(1)
    }
  }

  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        onDrop()
      }}
      className={cn(
        'rounded-xl transition-all',
        isExpanded
          ? 'bg-surface-container-lowest shadow-md'
          : 'bg-surface-container-lowest shadow-sm',
        isSelected
          ? 'lg:bg-surface-container-lowest lg:shadow-md'
          : 'lg:bg-surface-container lg:shadow-none',
        isDragging && 'opacity-50',
      )}
    >
      <div className="flex items-center gap-1 p-2 md:gap-2 md:p-3">
        <button
          id={`question-handle-${question.id}`}
          type="button"
          onKeyDown={handleHandleKeyDown}
          aria-label={`Reordenar pregunta ${number}. Usa las flechas arriba y abajo.`}
          className="grid h-10 w-8 shrink-0 cursor-grab place-items-center rounded-lg text-on-surface-variant hover:bg-surface-container-high active:cursor-grabbing"
        >
          <Icon name="drag_indicator" className="text-[22px]" />
        </button>

        <button
          type="button"
          onClick={() => {
            onSelect()
            onToggle()
          }}
          aria-current={isSelected ? 'true' : undefined}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-1 text-left"
        >
          <span
            className={cn(
              'grid h-8 min-w-8 shrink-0 place-items-center rounded-lg px-1.5 font-display text-label-md',
              isSelected || isExpanded
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface-variant lg:bg-surface-container-highest',
            )}
          >
            <span className="lg:hidden">P{number}</span>
            <span className="hidden lg:inline">{number}</span>
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-body text-body-md text-on-surface md:text-body-sm">
              {question.prompt || (
                <span className="text-on-surface-variant italic">
                  Pregunta sin enunciado
                </span>
              )}
            </span>
            <span className="hidden items-center gap-1 font-body text-body-sm text-on-surface-variant lg:flex">
              {question.timeLimitSeconds} s
              {issue ? (
                <span className="inline-flex items-center gap-0.5 text-ink-error">
                  · <Icon name="error" className="text-[14px]" /> {issue}
                </span>
              ) : null}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onDuplicate}
          aria-label={`Duplicar pregunta ${number}`}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-container text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface lg:h-9 lg:w-9 lg:bg-transparent"
        >
          <Icon name="content_copy" className="text-[20px]" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Eliminar pregunta ${number}`}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-container text-ink-error transition-colors hover:bg-error-container lg:h-9 lg:w-9 lg:bg-transparent lg:text-on-surface-variant lg:hover:text-ink-error"
        >
          <Icon name="delete" className="text-[20px]" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          aria-label={
            isExpanded
              ? `Contraer pregunta ${number}`
              : `Expandir pregunta ${number}`
          }
          className={cn(
            'grid h-10 w-10 shrink-0 place-items-center rounded-lg transition-colors lg:hidden',
            isExpanded
              ? 'bg-primary-fixed text-on-primary-fixed'
              : 'bg-surface-container text-on-surface-variant',
          )}
        >
          <Icon
            name={isExpanded ? 'expand_less' : 'expand_more'}
            className="text-[22px]"
          />
        </button>
      </div>

      {isExpanded ? (
        <div id={detailsId} className="flex flex-col gap-3 px-4 pb-4 lg:hidden">
          <h3 className="font-display text-title-lg text-on-surface">
            {question.prompt || 'Pregunta sin enunciado'}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">Opción múltiple</Badge>
            <Badge>
              <Icon name="timer" className="text-[14px]" />
              {question.timeLimitSeconds} s
            </Badge>
            <Badge>
              <Icon name="stars" className="text-[14px]" />
              {question.points} pts
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {getFilledOptions(question).map((option) => (
              <AnswerTile
                key={option.id}
                option={option}
                size="sm"
                showCorrect
              />
            ))}
          </div>
          {issue ? (
            <p className="flex items-center gap-1 font-display text-label-sm text-ink-error">
              <Icon name="error" className="text-[16px]" />
              {issue}
            </p>
          ) : null}
          <div className="flex gap-2">
            {/* Arrastrar no funciona en pantallas táctiles: mover con botones. */}
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={index === 0}
              aria-label={`Subir pregunta ${number}`}
              className={buttonStyles({
                variant: 'neutral',
                size: 'md',
                className: 'w-12 shrink-0 px-0',
              })}
            >
              <Icon name="arrow_upward" className="text-[20px]" />
            </button>
            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={index === total - 1}
              aria-label={`Bajar pregunta ${number}`}
              className={buttonStyles({
                variant: 'neutral',
                size: 'md',
                className: 'w-12 shrink-0 px-0',
              })}
            >
              <Icon name="arrow_downward" className="text-[20px]" />
            </button>
            <Link
              to={editHref}
              className={buttonStyles({
                variant: 'neutral',
                size: 'md',
                className: 'flex-1 gap-2',
              })}
            >
              <Icon name="edit" className="text-[20px]" />
              Editar pregunta
            </Link>
          </div>
        </div>
      ) : null}
    </li>
  )
}

const NEW_QUIZ: QuestionSetDetailOut = {
  id: 0,
  title: '',
  subject: '',
  description: '',
  visibility: 0,
  base_points: 100,
  questions: [],
}

const noRevalidate = (async () =>
  undefined) as unknown as KeyedMutator<QuestionSetDetailOut>

/** Cuestionario nuevo: no existe en el API hasta pulsar «Guardar cambios». */
export function NewQuizPage() {
  return <QuizEditorPage setId={null} detail={NEW_QUIZ} mutate={noRevalidate} />
}

export function QuizEditorRoute() {
  const { quizId = '' } = useParams()
  const setId = parseApiId(quizId)
  const { data, error, mutate } = useQuestionSet(setId)

  if (setId === null || (error instanceof ApiError && error.status === 404)) {
    return (
      <EditorStatus
        kind="not-found"
        title="No encontramos este cuestionario"
        description="Puede que se haya eliminado o que el enlace no sea correcto."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
      />
    )
  }
  if (!data && error) {
    return (
      <EditorStatus
        kind="error"
        title="No pudimos cargar el cuestionario"
        description="Revisa tu conexión e inténtalo de nuevo."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
        onRetry={() => void mutate()}
      />
    )
  }
  if (!data) {
    return <EditorStatus kind="loading" label="Cargando cuestionario…" />
  }

  return (
    <QuizEditorPage key={setId} setId={setId} detail={data} mutate={mutate} />
  )
}

type EditorLocationState = {
  toast?: string
  selectId?: string
} | null

type QuizEditorPageProps = {
  /** `null` mientras el cuestionario nuevo no se ha guardado. */
  setId: number | null
  detail: QuestionSetDetailOut
  mutate: KeyedMutator<QuestionSetDetailOut>
}

function QuizEditorPage({ setId, detail, mutate }: QuizEditorPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const isNew = setId === null
  const arrival = location.state as EditorLocationState
  const quiz = useMemo(() => toQuiz(detail), [detail])
  const [title, setTitle] = useState(quiz.title)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [details, setDetails] = useState({
    subject: quiz.subject,
    description: quiz.description,
  })
  const [pending, setPending] = useState(false)
  const savedCoverKey = useCoverKey(setId ?? 0)
  const [coverDraft, setCoverDraft] = useState<string | null>(null)
  const coverKey = coverDraft ?? savedCoverKey
  const cover = getCoverOption(coverKey)
  const [coverOpen, setCoverOpen] = useState(false)
  const [leaveHref, setLeaveHref] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(
    () => arrival?.selectId ?? quiz?.questions[0]?.id ?? null,
  )
  const [expandedId, setExpandedId] = useState<string | null>(
    () => arrival?.selectId ?? quiz?.questions[0]?.id ?? null,
  )
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Question | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(
    () => arrival?.toast ?? null,
  )
  const [liveMessage, setLiveMessage] = useState('')
  const toastTimer = useRef<number | undefined>(undefined)
  const titleInput = useRef<HTMLInputElement>(null)
  const focusAfterMove = useRef<string | null>(null)

  useEffect(() => {
    if (arrival?.toast) {
      toastTimer.current = window.setTimeout(
        () => setToast(null),
        TOAST_DURATION_MS,
      )
      window.history.replaceState({}, '')
    }
    return () => window.clearTimeout(toastTimer.current)
  }, [arrival])

  useEffect(() => {
    if (!focusAfterMove.current) return
    document
      .getElementById(`question-handle-${focusAfterMove.current}`)
      ?.focus()
    focusAfterMove.current = null
  })

  const current = quiz
  const coverChanged = coverDraft !== null && coverDraft !== savedCoverKey
  const isDirty = isNew
    ? Boolean(
        title.trim() ||
        details.subject.trim() ||
        details.description.trim() ||
        coverChanged,
      )
    : title.trim() !== current.title ||
      details.subject.trim() !== current.subject ||
      details.description.trim() !== current.description ||
      coverChanged

  // Avisa antes de salir con cambios sin guardar: enlaces internos y recarga.
  useEffect(() => {
    if (!isDirty) return
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return
      }
      const anchor = (event.target as Element | null)?.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target) return
      const url = new URL(anchor.href)
      if (url.origin !== window.location.origin) return
      const href = url.pathname + url.search + url.hash
      if (href === window.location.pathname) return
      event.preventDefault()
      event.stopPropagation()
      setLeaveHref(href)
    }
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }
    document.addEventListener('click', handleClick, true)
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isDirty])

  const questions = current.questions
  const count = questions.length
  const missing = Math.max(MIN_QUESTIONS_TO_PUBLISH - count, 0)
  const progress = Math.min(count / MIN_QUESTIONS_TO_PUBLISH, 1)
  const isPublished = current.status === 'published'
  const canPublish = !isPublished && missing === 0
  const selectedIndex = questions.findIndex((item) => item.id === selectedId)
  const selected = selectedIndex >= 0 ? questions[selectedIndex] : undefined
  const questionHref = (questionId: string) =>
    `/docente/cuestionarios/${current.id}/preguntas/${questionId}`

  function showToast(message: string) {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(
      () => setToast(null),
      TOAST_DURATION_MS,
    )
  }

  // Ejecuta una operación del API y vuelve a cargar el cuestionario.
  async function run(action: () => Promise<string | void>): Promise<boolean> {
    if (pending) return false
    setPending(true)
    setActionError(null)
    try {
      const message = await action()
      await mutate()
      if (message) showToast(message)
      return true
    } catch (error) {
      setActionError(describeQuestionSetError(error))
      void mutate()
      return false
    } finally {
      setPending(false)
    }
  }

  function validateTitle(value: string): string | null {
    const trimmed = value.trim()
    if (trimmed && trimmed.length < MIN_QUIZ_TITLE_LENGTH) {
      return `El título debe tener al menos ${MIN_QUIZ_TITLE_LENGTH} caracteres.`
    }
    return null
  }

  async function saveChanges(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (pending) return
    const trimmedTitle = title.trim()
    const error = validateTitle(trimmedTitle)
    setTitleError(error)
    if (error) {
      titleInput.current?.focus()
      return
    }
    const payload = {
      title: trimmedTitle || DEFAULT_QUIZ_TITLE,
      subject: details.subject.trim(),
      description: details.description.trim(),
    }

    if (setId === null) {
      setPending(true)
      setActionError(null)
      try {
        const created = await questionSetsApi.create(payload)
        setCoverKey(created.id!, coverKey)
        navigate(`/docente/cuestionarios/${created.id}`, {
          replace: true,
          state: { toast: 'Cuestionario creado.' },
        })
      } catch (requestError) {
        setActionError(describeQuestionSetError(requestError))
        setPending(false)
      }
      return
    }

    if (!isDirty) return
    const saved = await run(async () => {
      await questionSetsApi.update(setId, payload)
      if (coverChanged) setCoverKey(setId, coverKey)
      return 'Cambios guardados.'
    })
    if (saved) {
      setTitle(trimmedTitle)
      setDetails({
        subject: payload.subject,
        description: payload.description,
      })
      setCoverDraft(null)
    }
  }

  function moveQuestion(from: number, to: number) {
    if (pending || from === to || to < 0 || to >= count) return
    const reordered = [...questions]
    const [moved] = reordered.splice(from, 1)
    reordered.splice(to, 0, moved)
    const ids = reordered.map((item) => Number(item.id))
    const byId = new Map(detail.questions.map((item) => [item.id, item]))
    void mutate(
      {
        ...detail,
        questions: ids.map((id, idx) => ({ ...byId.get(id)!, idx })),
      },
      { revalidate: false },
    )
    void run(async () => {
      await questionSetsApi.reorderQuestions(setId!, ids)
    })
    setLiveMessage(`Pregunta movida a la posición ${to + 1} de ${count}.`)
    return moved.id
  }

  function handleDuplicate(index: number) {
    void run(async () => {
      const copy = await questionSetsApi.duplicateQuestion(
        setId!,
        Number(questions[index].id),
      )
      // El API añade la copia al final: se coloca justo debajo del original.
      const ids = questions.map((item) => Number(item.id))
      ids.splice(index + 1, 0, copy.id)
      await questionSetsApi.reorderQuestions(setId!, ids)
      setSelectedId(String(copy.id))
      setExpandedId(String(copy.id))
      return `Pregunta ${index + 1} duplicada.`
    })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const target = pendingDelete
    const index = questions.findIndex((item) => item.id === target.id)
    const next = questions.filter((item) => item.id !== target.id)
    const fallback = next[Math.min(index, next.length - 1)]?.id ?? null
    setPendingDelete(null)
    void run(async () => {
      await questionSetsApi.deleteQuestion(setId!, Number(target.id))
      if (selectedId === target.id) setSelectedId(fallback)
      if (expandedId === target.id) setExpandedId(null)
      if (isPublished && next.length < MIN_QUESTIONS_TO_PUBLISH) {
        await questionSetsApi.unpublish(setId!)
        return 'Pregunta eliminada. El cuestionario volvió a borrador.'
      }
      return 'Pregunta eliminada.'
    })
  }

  function handlePublish() {
    if (isDirty) {
      setActionError('Guarda los cambios antes de publicar.')
      return
    }
    if (!current.title.trim()) {
      setActionError('Ponle un título al cuestionario antes de publicarlo.')
      titleInput.current?.focus()
      return
    }

    const invalidIndex = questions.findIndex((item) => getQuestionIssue(item))
    if (invalidIndex >= 0) {
      const invalid = questions[invalidIndex]
      setActionError(
        `Pregunta ${invalidIndex + 1}: ${getQuestionIssue(invalid)}`,
      )
      setSelectedId(invalid.id)
      setExpandedId(invalid.id)
      return
    }

    void run(async () => {
      await questionSetsApi.publish(setId!)
      return '¡Cuestionario publicado!'
    })
  }

  const validation = isPublished
    ? {
        tone: 'bg-success-container text-on-success-container',
        icon: 'check_circle',
        title: 'Publicado',
        hint: `${count} preguntas · listo para jugar`,
      }
    : missing > 0
      ? {
          tone: 'bg-tertiary-fixed text-on-tertiary-fixed',
          icon: 'warning',
          title: `${count} / ${MIN_QUESTIONS_TO_PUBLISH} preguntas mínimas`,
          hint:
            missing === 1
              ? 'Falta 1 pregunta para publicar'
              : `Faltan ${missing} preguntas para publicar`,
        }
      : {
          tone: 'bg-primary-fixed text-on-primary-fixed',
          icon: 'task_alt',
          title: `${count} preguntas`,
          hint: 'Listo para publicar',
        }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-8 lg:px-8">
          <Link
            to="/docente"
            className="inline-flex w-fit items-center gap-1 rounded-lg py-1 font-display text-label-md text-on-surface-variant transition-colors hover:text-ink-primary"
          >
            <Icon name="arrow_back" className="text-[18px]" />
            Mis cuestionarios
          </Link>

          <section className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-6 lg:flex-row lg:items-center lg:justify-between">
            <form
              onSubmit={(event) => void saveChanges(event)}
              noValidate
              className="flex min-w-0 flex-1 flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2 lg:justify-start lg:gap-3">
                <h1 className="font-display text-label-sm text-ink-primary uppercase tracking-wider md:text-on-surface-variant">
                  {isNew ? 'Nuevo cuestionario' : 'Editor de cuestionario'}
                </h1>
                <Badge variant={isPublished ? 'green' : 'amber'}>
                  <Icon
                    name={isPublished ? 'check_circle' : 'edit_note'}
                    className="text-[16px]"
                  />
                  {isPublished ? 'Publicado' : 'Borrador'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCoverOpen(true)}
                  aria-label={`Cambiar icono del cuestionario (actual: ${cover.label})`}
                  className={cn(
                    'relative grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gradient-to-br transition-transform hover:scale-105 md:h-14 md:w-14',
                    cover.palette.cover,
                  )}
                >
                  <cover.Icon
                    aria-hidden="true"
                    weight="duotone"
                    className="h-7 w-7 md:h-8 md:w-8"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -bottom-1.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-on-primary shadow-sm"
                  >
                    <Icon name="edit" className="text-[14px]" />
                  </span>
                </button>
                <label htmlFor="quiz-title" className="sr-only">
                  Título del cuestionario
                </label>
                <input
                  ref={titleInput}
                  id="quiz-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    if (titleError) setTitleError(null)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setTitle(current.title)
                      setTitleError(null)
                    }
                  }}
                  placeholder={DEFAULT_QUIZ_TITLE}
                  maxLength={150}
                  aria-invalid={titleError ? true : undefined}
                  aria-describedby={titleError ? 'quiz-title-error' : undefined}
                  className="-ml-2 min-w-0 flex-1 truncate rounded-lg bg-transparent px-2 py-1 font-display text-headline-lg-mobile text-on-surface transition-colors placeholder:text-outline focus:bg-surface-container-low md:text-headline-md lg:max-w-lg lg:flex-none lg:field-sizing-content"
                />
                <button
                  type="button"
                  onClick={() => titleInput.current?.select()}
                  aria-label="Editar título"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-container text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface md:bg-transparent"
                >
                  <Icon name="edit" className="text-[20px]" />
                </button>
              </div>
              {titleError ? (
                <p
                  id="quiz-title-error"
                  role="alert"
                  className="flex items-center gap-1 font-body text-body-sm text-ink-error"
                >
                  <Icon name="error" className="text-[16px]" />
                  {titleError}
                </p>
              ) : null}
              <div className="mt-2 grid gap-2 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] lg:max-w-2xl">
                <QuizDetailField
                  label="Materia"
                  name="subject"
                  placeholder="Ej.: Biología"
                  maxLength={80}
                  value={details.subject}
                  onChange={(subject) =>
                    setDetails((value) => ({ ...value, subject }))
                  }
                  onRevert={() =>
                    setDetails((value) => ({
                      ...value,
                      subject: current.subject,
                    }))
                  }
                />
                <QuizDetailField
                  label="Descripción"
                  name="description"
                  placeholder="De qué trata y para quién es (opcional)"
                  maxLength={500}
                  value={details.description}
                  onChange={(description) =>
                    setDetails((value) => ({ ...value, description }))
                  }
                  onRevert={() =>
                    setDetails((value) => ({
                      ...value,
                      description: current.description,
                    }))
                  }
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={pending || (!isNew && !isDirty)}
                  aria-busy={pending}
                  className={buttonStyles({
                    size: 'md',
                    className: 'min-h-11 gap-2 px-5',
                  })}
                >
                  <Icon name="save" className="text-[20px]" />
                  {pending && isNew ? 'Guardando…' : 'Guardar cambios'}
                </button>
                <span
                  role="status"
                  className={cn(
                    'flex items-center gap-1 font-display text-label-md',
                    isNew || isDirty
                      ? 'text-ink-tertiary'
                      : 'text-on-surface-variant',
                  )}
                >
                  <Icon
                    name={isNew || isDirty ? 'edit_note' : 'cloud_done'}
                    className="text-[18px]"
                  />
                  {isNew
                    ? 'Aún no se ha guardado'
                    : isDirty
                      ? 'Cambios sin guardar'
                      : 'Todo guardado'}
                </span>
              </div>
            </form>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
              <div
                className={cn(
                  'flex flex-col gap-2 rounded-xl px-4 py-2.5 lg:rounded-full',
                  validation.tone,
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon name={validation.icon} filled className="text-[20px]" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-display text-label-md">
                      {validation.title}
                    </span>
                    <span className="font-body text-body-sm opacity-90">
                      {validation.hint}
                    </span>
                  </div>
                  <span className="font-display text-label-md lg:hidden">
                    {Math.round(progress * 100)}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Preguntas mínimas para publicar"
                  aria-valuemin={0}
                  aria-valuemax={MIN_QUESTIONS_TO_PUBLISH}
                  aria-valuenow={Math.min(count, MIN_QUESTIONS_TO_PUBLISH)}
                  className="h-2 overflow-hidden rounded-full bg-surface-container-lowest/70 lg:hidden"
                >
                  <div
                    className="h-full rounded-full bg-current transition-[width]"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handlePublish}
                disabled={!canPublish || pending}
                aria-busy={pending}
                className={cn(
                  'inline-flex min-h-14 items-center justify-center gap-2 rounded-xl px-6 font-display text-label-lg transition-all',
                  canPublish
                    ? 'bg-primary text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] hover:bg-primary-container active:translate-y-1 active:shadow-none'
                    : 'cursor-not-allowed bg-surface-container-highest text-on-surface-variant opacity-70',
                )}
              >
                <Icon
                  name={isPublished ? 'check' : canPublish ? 'publish' : 'lock'}
                  className="text-[20px]"
                />
                {isPublished ? 'Publicado' : 'Publicar cuestionario'}
              </button>
            </div>
          </section>

          {actionError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-error-container px-4 py-3 font-display text-label-md text-on-error-container"
            >
              <Icon name="error" className="text-[20px]" />
              {actionError}
            </p>
          ) : null}

          {isNew ? null : (
            <Link
              to={`/docente/cuestionarios/${current.id}/preguntas/nueva`}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-primary font-display text-label-lg text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] transition-all hover:bg-primary-container active:translate-y-1 active:shadow-none lg:hidden"
            >
              <Icon name="add_circle" className="text-[22px]" />
              Añadir pregunta
            </Link>
          )}

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <aside
              aria-labelledby="questions-heading"
              className="flex flex-col gap-3 lg:col-span-4 lg:rounded-xl lg:bg-surface-container-low lg:p-4"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <h2
                  id="questions-heading"
                  className="font-display text-title-lg text-on-surface"
                >
                  <span className="lg:hidden">Preguntas ({count})</span>
                  <span className="hidden lg:inline">Preguntas</span>
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant lg:hidden">
                  Toca para expandir
                </span>
                <Badge className="hidden bg-surface-container-highest lg:inline-flex">
                  {count === 1 ? '1 pregunta' : `${count} preguntas`}
                </Badge>
              </div>

              {count > 0 ? (
                <ol className="flex flex-col gap-2">
                  {questions.map((question, index) => (
                    <QuestionRow
                      key={question.id}
                      question={question}
                      index={index}
                      total={count}
                      isSelected={question.id === selectedId}
                      isExpanded={question.id === expandedId}
                      isDragging={question.id === draggingId}
                      editHref={questionHref(question.id)}
                      onSelect={() => setSelectedId(question.id)}
                      onToggle={() =>
                        setExpandedId((open) =>
                          open === question.id ? null : question.id,
                        )
                      }
                      onDuplicate={() => handleDuplicate(index)}
                      onDelete={() => setPendingDelete(question)}
                      onMove={(direction) => {
                        focusAfterMove.current =
                          moveQuestion(index, index + direction) ?? null
                      }}
                      onDragStart={() => setDraggingId(question.id)}
                      onDragEnd={() => setDraggingId(null)}
                      onDrop={() => {
                        const from = questions.findIndex(
                          (item) => item.id === draggingId,
                        )
                        if (from >= 0) moveQuestion(from, index)
                        setDraggingId(null)
                      }}
                    />
                  ))}
                </ol>
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-8 text-center lg:bg-surface-container">
                  <Icon name="quiz" className="text-[36px] text-ink-primary" />
                  <p className="font-display text-title-lg text-on-surface">
                    Aún no hay preguntas
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {isNew
                      ? 'Guarda el cuestionario para empezar a añadir preguntas.'
                      : `Añade al menos ${MIN_QUESTIONS_TO_PUBLISH} para poder publicar.`}
                  </p>
                </div>
              )}

              {isNew ? null : (
                <Link
                  to={`/docente/cuestionarios/${current.id}/preguntas/nueva`}
                  className="hidden min-h-14 items-center justify-center gap-2 rounded-xl bg-primary-fixed font-display text-label-lg text-on-primary-fixed shadow-sm transition-colors hover:bg-primary hover:text-on-primary lg:flex"
                >
                  <Icon name="add" className="text-[22px]" />
                  Añadir pregunta
                </Link>
              )}
            </aside>

            <section
              aria-label="Vista previa de la pregunta"
              className="hidden flex-col gap-8 rounded-xl bg-surface-container-lowest p-8 shadow-md lg:col-span-8 lg:flex"
            >
              {selected ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary px-4 py-1 font-display text-label-md text-on-primary">
                        Pregunta {selectedIndex + 1} de {count}
                      </span>
                      <Badge variant="blue">Opción múltiple</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1 font-display text-label-md text-on-surface">
                        <Icon
                          name="timer"
                          className="text-[18px] text-on-surface-variant"
                        />
                        {selected.timeLimitSeconds} s
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1 font-display text-label-md text-on-surface">
                        <Icon
                          name="bolt"
                          className="text-[18px] text-on-surface-variant"
                        />
                        {selected.points} pts
                      </span>
                      <Link
                        to={questionHref(selected.id)}
                        className={buttonStyles({
                          variant: 'neutral',
                          size: 'md',
                          className: 'min-h-10 gap-2 px-4',
                        })}
                      >
                        <Icon name="edit" className="text-[18px]" />
                        Editar pregunta
                      </Link>
                    </div>
                  </div>

                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl bg-surface-container-low px-8 py-10 text-center">
                    <span className="font-display text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Vista previa del enunciado
                    </span>
                    <p className="font-display text-headline-md text-on-surface">
                      {selected.prompt || (
                        <span className="text-outline italic">
                          Pregunta sin enunciado
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {getFilledOptions(selected).map((option) => (
                      <AnswerTile key={option.id} option={option} showCorrect />
                    ))}
                  </div>

                  {getQuestionIssue(selected) ? (
                    <p className="flex items-center gap-2 font-display text-label-md text-ink-error">
                      <Icon name="error" className="text-[18px]" />
                      {getQuestionIssue(selected)}
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="flex min-h-80 flex-col items-center justify-center gap-2 text-center">
                  <Icon
                    name="preview"
                    className="text-[40px] text-ink-primary"
                  />
                  <p className="font-display text-title-lg text-on-surface">
                    Selecciona una pregunta
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Aquí verás cómo la verán tus estudiantes.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <p role="status" className="sr-only">
        {liveMessage}
      </p>
      <Toast message={toast} />

      <CoverPicker
        open={coverOpen}
        value={coverKey}
        onChange={(key) => {
          setCoverDraft(key)
          setCoverOpen(false)
        }}
        onClose={() => setCoverOpen(false)}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="¿Eliminar pregunta?"
        description={`Se eliminará “${pendingDelete?.prompt || 'Pregunta sin enunciado'}”. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        icon="delete"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={leaveHref !== null}
        title="¿Salir sin guardar?"
        description="Tienes cambios sin guardar en este cuestionario. Si sales ahora, se perderán."
        confirmLabel="Salir sin guardar"
        icon="warning"
        confirmVariant="danger"
        onConfirm={() => {
          const href = leaveHref
          setLeaveHref(null)
          if (href) navigate(href)
        }}
        onClose={() => setLeaveHref(null)}
      />

      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
