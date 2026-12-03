import { getCoverOption } from '../../data/coverCatalog'
import { cn } from '../../lib/cn'

type QuizCoverIconProps = {
  cover: string
  size: number
  className?: string
}

/** Recuadro con el icono duotono de la portada del cuestionario. */
export function QuizCoverIcon({ cover, size, className }: QuizCoverIconProps) {
  const option = getCoverOption(cover)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-lg',
        option.palette.cover,
        className,
      )}
    >
      <option.Icon size={size} weight="duotone" />
    </span>
  )
}
