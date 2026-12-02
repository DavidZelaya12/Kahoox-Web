import { setTheme, useTheme } from '../../lib/theme'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type ThemeToggleProps = {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const theme = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="Modo oscuro"
      aria-pressed={isDark}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={cn(
        'grid h-11 w-11 shrink-0 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface',
        className,
      )}
    >
      <Icon
        name={isDark ? 'light_mode' : 'dark_mode'}
        className="text-[22px]"
      />
    </button>
  )
}
