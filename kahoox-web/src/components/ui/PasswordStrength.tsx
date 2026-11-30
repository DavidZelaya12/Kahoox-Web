import { cn } from '../../lib/cn'

type StrengthLevel = 0 | 1 | 2 | 3

type Strength = {
  level: StrengthLevel
  label: string
}

const levelStyles: Record<
  StrengthLevel,
  { bar: string; text: string }
> = {
  0: {
    bar: 'bg-surface-container-highest',
    text: 'text-on-surface-variant',
  },
  1: {
    bar: 'bg-error',
    text: 'text-error',
  },
  2: {
    bar: 'bg-tertiary-fixed-dim',
    text: 'text-on-tertiary-fixed-variant',
  },
  3: {
    bar: 'bg-secondary',
    text: 'text-secondary',
  },
}

function getStrength(password: string): Strength {
  if (!password) {
    return { level: 0, label: 'sin definir' }
  }

  const characterGroups = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  if (password.length >= 8 && characterGroups >= 3) {
    return { level: 3, label: 'Fuerte' }
  }

  if (password.length >= 8 && characterGroups >= 2) {
    return { level: 2, label: 'Media' }
  }

  return { level: 1, label: 'Débil' }
}

type PasswordStrengthProps = {
  password: string
  variant?: 'inline' | 'panel'
  className?: string
}

export function PasswordStrength({
  password,
  variant = 'inline',
  className,
}: PasswordStrengthProps) {
  const { level, label } = getStrength(password)
  const styles = levelStyles[level]

  return (
    <div
      className={cn(
        variant === 'panel'
          ? 'flex flex-col gap-3 rounded-lg bg-surface-container-low p-4'
          : 'flex flex-col gap-1',
        className,
      )}
    >
      {variant === 'panel' ? (
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-label-sm text-on-surface-variant">
            Seguridad de la contraseña
          </span>
          <span
            aria-live="polite"
            className={cn('font-display text-label-md', styles.text)}
          >
            Seguridad: {label}
          </span>
        </div>
      ) : null}

      <div className="grid h-2 grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              'h-full rounded-full transition-colors',
              bar <= level ? styles.bar : 'bg-surface-container-highest',
            )}
          />
        ))}
      </div>

      {variant === 'inline' ? (
        <div className="flex items-center justify-between gap-2">
          <span
            aria-live="polite"
            className="font-display text-label-sm text-on-surface-variant"
          >
            Seguridad: {label}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            8+ caracteres
          </span>
        </div>
      ) : null}
    </div>
  )
}
