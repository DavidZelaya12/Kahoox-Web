import type { QuizCoverTone } from '../../data/types'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { quizToneStyles } from './quizToneStyles'

type QuizCoverProps = {
  tone: QuizCoverTone
  questionCount: number
  className?: string
}

export function QuizCover({ tone, questionCount, className }: QuizCoverProps) {
  const style = quizToneStyles[tone]

  return (
    <div
      className={cn(
        'relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br',
        style.cover,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 -left-3 h-10 w-10 rounded-full bg-surface-container-lowest/40"
      />
      <span
        aria-hidden="true"
        className="absolute right-2 top-2 h-3 w-3 rotate-12 rounded-sm bg-surface-container-lowest/50"
      />
      <Icon name={style.icon} filled className="relative text-[40px]" />
      <span className="absolute right-1 bottom-1 rounded bg-primary px-1.5 py-0.5 font-display text-label-sm text-on-primary">
        {questionCount} preg.
      </span>
    </div>
  )
}
