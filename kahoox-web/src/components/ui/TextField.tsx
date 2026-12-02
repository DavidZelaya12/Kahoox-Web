import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id?: string
  label: string
  icon?: string
  labelAction?: ReactNode
  trailing?: ReactNode
  error?: string
  containerClassName?: string
}

export function TextField({
  id,
  label,
  icon,
  labelAction,
  trailing,
  error,
  className,
  containerClassName,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="font-display text-label-md text-on-surface"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div
        className={cn(
          'flex h-12 items-center gap-2.5 rounded-lg bg-surface-container-low px-4 transition-colors focus-within:bg-surface-container-high md:bg-surface-container',
          error && 'ring-2 ring-ink-error',
          containerClassName,
        )}
      >
        {icon ? (
          <Icon
            name={icon}
            className="text-[20px] text-on-surface-variant"
          />
        ) : null}

        <input
          id={inputId}
          className={cn(
            'h-full w-full min-w-0 bg-transparent font-body text-body-md text-on-surface outline-none placeholder:text-outline focus-visible:outline-none',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />

        {trailing}
      </div>

      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1 font-body text-body-sm text-ink-error"
        >
          <Icon name="error" className="mt-0.5 text-[16px]" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
