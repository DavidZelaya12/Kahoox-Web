import type { ReactNode } from 'react'
import type { AnswerOption } from '../../data/types'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { AnswerShapeIcon } from './AnswerShapeIcon'
import { answerStyles } from './answerStyles'

type AnswerTileProps = {
  option: AnswerOption
  size?: 'sm' | 'md' | 'lg'
  showCorrect?: boolean
  dimmed?: boolean
  trailing?: ReactNode
  className?: string
}

const sizeStyles = {
  sm: 'min-h-10 gap-2 rounded-lg px-3 py-2 text-label-md',
  md: 'min-h-20 gap-4 rounded-xl px-6 py-5 text-title-lg',
  lg: 'min-h-24 gap-4 rounded-xl px-5 py-5 text-title-lg md:min-h-32 md:text-headline-sm',
}

export function AnswerTile({
  option,
  size = 'md',
  showCorrect = false,
  dimmed = false,
  trailing,
  className,
}: AnswerTileProps) {
  const style = answerStyles[option.color]

  return (
    <div
      className={cn(
        'flex items-center font-display',
        style.tile,
        style.shadow,
        sizeStyles[size],
        dimmed && 'opacity-40',
        className,
      )}
    >
      <AnswerShapeIcon
        shape={option.shape}
        className={size === 'sm' ? 'h-4 w-4' : 'h-7 w-7'}
      />
      <span className="min-w-0 flex-1 break-words">
        {option.text || (
          <span className="italic opacity-70">Respuesta vacía</span>
        )}
      </span>
      {showCorrect && option.isCorrect ? (
        <>
          <Icon
            name="check_circle"
            className={size === 'sm' ? 'text-[18px]' : 'text-[26px]'}
          />
          <span className="sr-only">(correcta)</span>
        </>
      ) : null}
      {trailing}
    </div>
  )
}
