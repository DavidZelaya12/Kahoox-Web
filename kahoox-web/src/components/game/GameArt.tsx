import { cn } from '../../lib/cn'
import { gameArt, type GameArtName } from './gameArtSources'

type GameArtProps = {
  name: GameArtName
  className?: string
}

/** Ilustración decorativa del juego (el texto de al lado da el significado). */
export function GameArt({ name, className }: GameArtProps) {
  return (
    <img
      src={gameArt[name]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('inline-block h-6 w-6 shrink-0 select-none', className)}
    />
  )
}
