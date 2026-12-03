import { getCoverOption } from '../../data/coverCatalog'
import { cn } from '../../lib/cn'

type QuizCoverProps = {
  cover: string
  questionCount: number
  className?: string
}

export function QuizCover({ cover, questionCount, className }: QuizCoverProps) {
  const option = getCoverOption(cover)

  return (
    <div
      className={cn(
        'relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg',
        option.palette.cover,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 -left-3 h-10 w-10 rounded-full bg-white/35"
      />
      <span
        aria-hidden="true"
        className="absolute top-2 right-2 h-3 w-3 rotate-12 rounded-sm bg-white/45"
      />
      <option.Icon
        aria-hidden="true"
        size={40}
        weight="duotone"
        className="relative"
      />
      <span className="absolute right-1 bottom-1 rounded bg-primary px-1.5 py-0.5 font-display text-label-sm text-on-primary">
        {questionCount} preg.
      </span>
    </div>
  )
}
