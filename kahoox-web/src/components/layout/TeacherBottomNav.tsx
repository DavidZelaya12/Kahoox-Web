import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import type { TeacherNavItem } from './TeacherHeader'

type TeacherBottomNavProps = {
  active?: TeacherNavItem
}

const sideItems: Array<{
  id: TeacherNavItem
  label: string
  icon: string
  to: string
}> = [
  { id: 'cuestionarios', label: 'Cuestionarios', icon: 'quiz', to: '/docente' },
  { id: 'historial', label: 'Historial', icon: 'history', to: '/docente/historial' },
]

function BottomNavItem({
  item,
  active,
}: {
  item: (typeof sideItems)[number]
  active?: TeacherNavItem
}) {
  const isActive = active === item.id

  return (
    <Link
      to={item.to}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 rounded-lg px-2 font-display text-label-sm transition-colors',
        isActive
          ? 'font-bold text-ink-primary'
          : 'text-on-surface-variant hover:text-on-surface',
      )}
    >
      <Icon name={item.icon} className="text-[24px]" />
      <span>{item.label}</span>
    </Link>
  )
}

export function TeacherBottomNav({ active }: TeacherBottomNavProps) {
  const accountItem = {
    id: 'cuenta' as const,
    label: 'Cuenta',
    icon: 'person',
    to: '/docente/cuenta',
  }

  return (
    <nav
      aria-label="Navegación docente móvil"
      className="fixed inset-x-0 bottom-0 z-50 bg-surface/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl md:hidden"
    >
      <div className="flex h-20 items-center justify-around px-2">
        {sideItems.map((item) => (
          <BottomNavItem key={item.id} item={item} active={active} />
        ))}

        <Link
          to="/docente/cuestionarios/nuevo"
          aria-label="Crear cuestionario"
          className="grid h-12 w-12 place-items-center rounded-full bg-primary text-on-primary shadow-[0_4px_0_0_var(--color-primary-shade)] transition-all hover:bg-primary-container active:translate-y-1 active:shadow-none"
        >
          <Icon name="add" className="text-[26px]" />
        </Link>

        <BottomNavItem item={accountItem} active={active} />
      </div>
    </nav>
  )
}
