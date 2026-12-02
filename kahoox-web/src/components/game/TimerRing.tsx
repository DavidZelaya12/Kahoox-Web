import { cn } from '../../lib/cn'

type TimerRingProps = {
  secondsLeft: number
  totalSeconds: number
  size?: 'sm' | 'lg'
  className?: string
}

const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const WARNING_SECONDS = 5

export function TimerRing({
  secondsLeft,
  totalSeconds,
  size = 'lg',
  className,
}: TimerRingProps) {
  const ratio = totalSeconds > 0 ? secondsLeft / totalSeconds : 0
  const isWarning = secondsLeft > 0 && secondsLeft <= WARNING_SECONDS

  return (
    <div
      role="timer"
      aria-label={`${secondsLeft} segundos restantes`}
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full bg-surface-container-lowest',
        size === 'lg' ? 'h-28 w-28' : 'h-20 w-20',
        className,
      )}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="8"
          className="stroke-surface-container-high"
        />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
          className={cn(
            'transition-[stroke-dashoffset] duration-300 ease-linear motion-reduce:transition-none',
            isWarning ? 'stroke-ink-error' : 'stroke-ink-primary',
          )}
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          'relative font-display font-extrabold tabular-nums',
          size === 'lg' ? 'text-headline-lg' : 'text-headline-sm',
          isWarning ? 'text-ink-error' : 'text-on-surface',
        )}
      >
        {secondsLeft}
        <span className={size === 'lg' ? 'text-headline-sm' : 'text-label-md'}>
          {' '}
          s
        </span>
      </span>
    </div>
  )
}
