import type { AnswerShape } from '../../data/types'
import { cn } from '../../lib/cn'

type AnswerShapeIconProps = {
  shape: AnswerShape
  filled?: boolean
  className?: string
}

const shapePaths: Record<AnswerShape, string> = {
  triangle: 'M12 3.5 21 19.5H3Z',
  diamond: 'M12 3 21 12 12 21 3 12Z',
  circle: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z',
  square: 'M4.5 4.5h15v15h-15Z',
}

export function AnswerShapeIcon({
  shape,
  filled = false,
  className,
}: AnswerShapeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('h-6 w-6 shrink-0', className)}
    >
      <path
        d={shapePaths[shape]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}
