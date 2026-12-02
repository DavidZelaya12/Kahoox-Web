import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type ToastProps = {
  message: string | null
  icon?: string
  iconClassName?: string
}

export function Toast({
  message,
  icon = 'check_circle',
  iconClassName = 'text-tertiary-fixed-dim dark:text-on-tertiary-fixed-variant',
}: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-28 z-50 flex justify-center md:inset-x-auto md:right-6 md:bottom-6"
    >
      {message ? (
        <div className="flex items-center gap-3 rounded-xl bg-inverse-surface px-5 py-4 text-inverse-on-surface shadow-xl">
          <Icon
            name={icon}
            filled
            className={cn('text-[22px]', iconClassName)}
          />
          <span className="font-display text-label-md">{message}</span>
        </div>
      ) : null}
    </div>
  )
}
