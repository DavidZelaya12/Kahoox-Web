import { cn } from '../../lib/cn'

// Texto oscuro sobre colores claros (ámbar, celeste) para mantener contraste AA.
function needsDarkText(hex: string) {
  const value = hex.replace('#', '')
  if (value.length !== 6) return false
  const [r, g, b] = [0, 2, 4].map((index) => {
    const channel = parseInt(value.slice(index, index + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3
}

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
        variant === 'soft'
          ? 'text-on-surface'
          : needsDarkText(color)
            ? 'text-on-tertiary-fixed'
            : 'text-white',
        className,
      )}
    >
      {initials}
    </span>
  )
}
