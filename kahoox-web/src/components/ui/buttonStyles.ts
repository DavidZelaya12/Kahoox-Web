import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'blue' | 'neutral' | 'ghost' | 'danger'
export type ButtonSize = 'md' | 'lg'

export type ButtonStyleOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  justify?: 'center' | 'between'
  className?: string
}

const baseStyles =
  'inline-flex items-center gap-3 rounded-lg font-display font-extrabold transition-all duration-200 disabled:pointer-events-none disabled:opacity-60'

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] hover:bg-primary-container active:translate-y-1 active:shadow-none',
  blue: 'bg-secondary text-on-secondary shadow-[0_4px_0_0_var(--color-on-secondary-fixed-variant)] hover:bg-on-secondary-fixed-variant active:translate-y-1 active:shadow-none',
  neutral:
    'bg-surface-container text-on-surface shadow-[0_3px_0_0_var(--color-outline-variant)] hover:bg-surface-container-high active:translate-y-0.5 active:shadow-none',
  ghost: 'bg-transparent text-ink-primary hover:bg-primary-fixed',
  danger:
    'bg-error-container text-on-error-container shadow-[0_3px_0_0_var(--color-error)] hover:brightness-95 active:translate-y-0.5 active:shadow-none',
}

const sizeStyles: Record<ButtonSize, string> = {
  md: 'min-h-12 px-5 text-label-md',
  lg: 'min-h-14 px-6 py-4 text-label-lg',
}

export function buttonStyles({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  justify = 'center',
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    justify === 'between' ? 'justify-between' : 'justify-center',
    fullWidth && 'w-full',
    className,
  )
}
