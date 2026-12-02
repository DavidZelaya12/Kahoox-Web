import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Logo } from '../brand/Logo'
import { Badge } from '../ui/Badge'
import { Icon } from '../ui/Icon'
import { ThemeToggle } from '../ui/ThemeToggle'

export type TeacherNavItem = 'cuestionarios' | 'historial' | 'cuenta'

type TeacherHeaderProps = {
  active?: TeacherNavItem
  /** Sin sesión (login/registro): solo la marca, sin navegación privada. */
  guest?: boolean
}

const navItems: Array<{ id: TeacherNavItem; label: string; to: string }> = [
  { id: 'cuestionarios', label: 'Mis cuestionarios', to: '/docente' },
  { id: 'historial', label: 'Historial', to: '/docente/historial' },
  { id: 'cuenta', label: 'Mi cuenta', to: '/docente/cuenta' },
]

export function TeacherHeader({ active, guest = false }: TeacherHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/90 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/"
            aria-label="Volver al inicio"
            className="hidden shrink-0 rounded-lg md:inline-flex"
          >
            <Logo size="xs" />
          </Link>
          {guest ? (
            <Link
              to="/"
              aria-label="Volver al inicio"
              className="rounded-lg font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink-primary md:hidden"
            >
              kahux
            </Link>
          ) : (
            <span className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink-primary md:hidden">
              kahux
            </span>
          )}
          <Badge variant="purple" className="md:hidden">
            Docente
          </Badge>
        </div>

        {guest ? null : (
          <nav
            aria-label="Navegación docente"
            className="hidden items-center gap-1 md:flex"
          >
            {navItems.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                aria-current={active === item.id ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-4 py-2 font-display text-label-md transition-colors',
                  active === item.id
                    ? 'bg-primary-fixed font-bold text-on-primary-fixed'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          <ThemeToggle />
          {guest ? null : (
            <Link
              to="/docente/cuenta"
              aria-label="Mi cuenta"
              className="group grid h-11 w-11 place-items-center rounded-full"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-on-primary transition-colors group-hover:bg-primary-container">
                <Icon name="person" className="text-[18px]" />
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
