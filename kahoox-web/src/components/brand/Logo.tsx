import markUrl from '../../assets/brand/logo-mark.svg'
import wordmarkUrl from '../../assets/brand/logo-wordmark.svg'
import wordmarkDarkUrl from '../../assets/brand/logo-wordmark-dark.svg'
import { cn } from '../../lib/cn'

type LogoSize = 'xs' | 'sm' | 'md' | 'lg'

type LogoProps = {
  size?: LogoSize
  /** `mark`: solo el icono, para cabeceras con poco espacio. */
  variant?: 'full' | 'mark'
  className?: string
}

const heights: Record<LogoSize, string> = {
  xs: 'h-7 md:h-8',
  sm: 'h-9',
  md: 'h-10 md:h-12',
  lg: 'h-14 md:h-16',
}

export function Logo({ size = 'md', variant = 'full', className }: LogoProps) {
  if (variant === 'mark') {
    return (
      <img
        src={markUrl}
        alt="kahux"
        className={cn(
          'aspect-square w-auto shrink-0',
          heights[size],
          className,
        )}
      />
    )
  }

  // El wordmark tiene una versión para cada tema; solo se ve la que toca.
  return (
    <span className={cn('inline-flex shrink-0', className)}>
      <img
        src={wordmarkUrl}
        alt="kahux"
        className={cn('aspect-[260/64] w-auto dark:hidden', heights[size])}
      />
      <img
        src={wordmarkDarkUrl}
        alt="kahux"
        className={cn(
          'hidden aspect-[260/64] w-auto dark:block',
          heights[size],
        )}
      />
    </span>
  )
}
