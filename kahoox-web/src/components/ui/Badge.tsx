import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type BadgeVariant =
  | 'neutral'
  | 'purple'
  | 'blue'
  | 'amber'
  | 'green'
  | 'red'
  | 'outline'

type BadgeProps = {
  children: ReactNode
  variant?: BadgeVariant
  uppercase?: boolean
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-container text-on-surface-variant',
  purple: 'bg-primary-fixed text-on-primary-fixed',
  blue: 'bg-secondary-fixed text-on-secondary-fixed',
  amber: 'bg-tertiary-fixed text-on-tertiary-fixed',
  green: 'bg-success-container text-on-success-container',
  red: 'bg-error-container text-on-error-container',
  outline: 'border border-outline-variant text-on-surface-variant',
}

export function Badge({
  children,
  variant = 'neutral',
  uppercase = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-display text-label-sm font-bold',
        uppercase && 'uppercase tracking-[0.08em]',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
