import { Link } from 'react-router-dom'
import type { Quiz } from '../../data/types'
import { cn } from '../../lib/cn'
import { Badge } from '../ui/Badge'
import { Icon } from '../ui/Icon'
import { QuizCover } from './QuizCover'
import { quizToneStyles } from './quizToneStyles'

type QuizCardProps = {
  quiz: Quiz
  isLaunching: boolean
  launchDisabled: boolean
  onLaunch: (quiz: Quiz) => void
}

export function QuizCard({
  quiz,
  isLaunching,
  launchDisabled,
  onLaunch,
}: QuizCardProps) {
  const style = quizToneStyles[quiz.coverTone]
  const isDraft = quiz.status === 'draft'
  const titleId = `quiz-${quiz.id}-title`
  const draftNoteId = `quiz-${quiz.id}-draft-note`

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-md transition-shadow md:shadow-sm md:hover:shadow-md"
    >
      <div className="flex flex-1 items-start gap-4 p-4 md:flex-col md:p-6">
        <QuizCover
          tone={quiz.coverTone}
          questionCount={quiz.questionCount}
          className="md:hidden"
        />

        <div className="flex w-full min-w-0 flex-1 flex-col gap-1 md:gap-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'hidden h-10 w-10 shrink-0 place-items-center rounded-lg md:grid',
                  style.tile,
                )}
              >
                <Icon name={style.icon} className="text-[22px]" />
              </span>
              {quiz.subject ? (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 font-display text-label-sm md:rounded-lg md:bg-surface-container md:px-2 md:py-1 md:uppercase md:tracking-wider md:text-on-surface-variant',
                    style.tile,
                  )}
                >
                  {quiz.subject}
                </span>
              ) : null}
              {isDraft ? (
                <Badge variant="amber" className="px-2 py-0.5">
                  Borrador
                </Badge>
              ) : null}
            </div>
            {quiz.updatedLabel ? (
              <span className="font-body text-body-sm text-on-surface-variant md:rounded-full md:bg-surface-container-low md:px-2 md:py-1 md:font-display md:text-label-sm">
                {quiz.updatedLabel}
              </span>
            ) : null}
          </div>

          <div className="min-w-0">
            <h3
              id={titleId}
              className="truncate font-display text-title-lg text-on-surface md:text-headline-sm"
            >
              {quiz.title || 'Cuestionario sin título'}
            </h3>
            {quiz.description ? (
              <p className="mt-0.5 truncate font-body text-body-sm text-on-surface-variant md:mt-1 md:line-clamp-2 md:whitespace-normal">
                {quiz.description}
              </p>
            ) : null}
            {isDraft ? (
              <p
                id={draftNoteId}
                className="mt-2 flex items-start gap-1 font-display text-label-sm text-ink-tertiary"
              >
                <Icon name="info" className="text-[16px]" />
                Publícalo para poder iniciar una sala.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 pb-4 md:justify-between md:gap-4 md:bg-surface-container-low/60 md:px-6 md:py-4">
        <span className="hidden items-center gap-2 font-display text-label-md text-on-surface md:flex">
          <Icon name="quiz" className={cn('text-[20px]', style.accentText)} />
          {quiz.questionCount} preguntas
        </span>

        <div className="flex flex-1 items-center gap-2 md:flex-none">
          <Link
            to={`/docente/cuestionarios/${quiz.id}`}
            aria-label={`Editar ${quiz.title}`}
            className="flex h-12 flex-1 items-center justify-center gap-1 rounded-lg bg-surface-container font-display text-label-lg text-on-surface shadow-[0_3px_0_0_var(--color-outline-variant)] transition-all hover:bg-surface-container-high active:translate-y-0.5 active:shadow-none md:h-10 md:flex-none md:bg-surface-container-lowest md:px-4 md:text-label-md md:shadow-sm md:hover:bg-surface-container"
          >
            <Icon name="edit" className="text-[20px] md:text-[18px]" />
            Editar
          </Link>
          <button
            type="button"
            onClick={() => onLaunch(quiz)}
            disabled={isDraft || (launchDisabled && !isLaunching)}
            aria-busy={isLaunching}
            aria-label={`Iniciar sala con ${quiz.title}`}
            aria-describedby={isDraft ? draftNoteId : undefined}
            className="flex h-12 flex-[1.4] items-center justify-center gap-1 rounded-lg bg-primary font-display text-label-lg text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] transition-all hover:bg-primary-container active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 md:h-10 md:flex-none md:px-4 md:text-label-md md:shadow-sm md:active:translate-y-0.5"
          >
            <Icon
              name={isLaunching ? 'progress_activity' : 'play_arrow'}
              filled={!isLaunching}
              className={cn(
                'text-[20px] md:text-[18px]',
                isLaunching && 'animate-spin motion-reduce:animate-none',
              )}
            />
            {isLaunching ? 'Preparando…' : 'Iniciar sala'}
          </button>
        </div>
      </div>
    </article>
  )
}
