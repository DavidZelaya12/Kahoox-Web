import { cn } from '../../lib/cn'

type PlayerAvatarProps = {
  initials: string
  color: string
  variant?: 'soft' | 'solid'
  className?: string
}

export function PlayerAvatar({
  initials,
  color,
  variant = 'soft',
  className,
}: PlayerAvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={
        variant === 'solid'
          ? { backgroundColor: color }
          : { backgroundColor: `${color}2e` }
      }
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-label-md',
        variant === 'solid' ? 'text-white' : 'text-on-surface',
        className,
      )}
    >
      {initials}
    </span>
  )
}
