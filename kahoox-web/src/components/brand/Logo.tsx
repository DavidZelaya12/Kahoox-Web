import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

type LogoSize = 'sm' | 'md' | 'lg'

type LogoProps = {
  size?: LogoSize
  className?: string
}

const markStyles: Record<LogoSize, string> = {
  sm: 'h-9 w-9 rounded-[10px]',
  md: 'h-10 w-10 rounded-xl md:h-12 md:w-12',
  lg: 'h-14 w-14 rounded-2xl md:h-16 md:w-16',
}

const iconStyles: Record<LogoSize, string> = {
  sm: 'text-[22px]',
  md: 'text-[24px] md:text-[28px]',
  lg: 'text-[30px] md:text-[34px]',
}

const wordmarkStyles: Record<LogoSize, string> = {
  sm: 'text-[26px]',
  md: 'text-[32px] md:text-[36px]',
  lg: 'text-[36px] md:text-[42px]',
}

export function Logo({ size = 'md', className }: LogoProps) {
  return (
    <span
      aria-label="kahux"
      className={cn(
        'inline-flex items-center gap-2 text-primary md:gap-2.5',
        className,
      )}
    >
      <span
        className={cn(
          'grid shrink-0 place-items-center bg-primary text-on-primary shadow-md',
          markStyles[size],
        )}
      >
        <Icon name="bolt" filled className={iconStyles[size]} />
      </span>
      <span
        className={cn(
          'font-display font-extrabold leading-none tracking-[-0.035em]',
          wordmarkStyles[size],
        )}
      >
        kahux
      </span>
    </span>
  )
}
