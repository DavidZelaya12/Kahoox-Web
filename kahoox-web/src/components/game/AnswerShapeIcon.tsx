import type { AnswerShape } from '../../data/types'
import { cn } from '../../lib/cn'

type AnswerShapeIconProps = {
  shape: AnswerShape
  filled?: boolean
  className?: string
}

// Geometría del set de marca (shape-*.svg): esquinas redondeadas por el trazo.
const shapePaths: Record<AnswerShape, string> = {
  triangle: 'M12 4 21 19.5H3Z',
  diamond: 'M12 3 20.5 12 12 21 3.5 12Z',
  circle: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Z',
  square:
    'M6.5 5h11A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 17.5v-11A1.5 1.5 0 0 1 6.5 5Z',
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
        strokeWidth={filled ? 3 : 2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
