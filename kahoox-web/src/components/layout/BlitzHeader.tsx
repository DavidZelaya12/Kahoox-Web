import { Link } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { Icon } from '../ui/Icon'
import { ThemeToggle } from '../ui/ThemeToggle'

export function BlitzHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/90 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/"
            aria-label="Volver al inicio"
            className="hidden shrink-0 rounded-lg md:inline-flex"
          >
            <Logo size="xs" />
          </Link>
          <Link
            to="/"
            aria-label="Volver al inicio"
            className="rounded-lg font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink-primary md:hidden"
          >
            kahux
          </Link>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-tertiary-fixed-dim px-3 py-1 font-display text-label-sm font-bold text-on-tertiary-fixed">
            <Icon name="bolt" filled className="text-[16px]" />
            Modo Blitz
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden font-body text-body-sm text-on-surface-variant sm:inline">
            Sin cuenta · no se guarda nada
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
