import { Link } from 'react-router-dom'
import { Badge } from '../ui/Badge'
import { Icon } from '../ui/Icon'

export function StudentHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden bg-surface/90 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl md:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            aria-label="Volver al inicio"
            className="font-display text-headline-sm font-bold lowercase tracking-tight text-primary"
          >
            kahux
          </Link>
          <Badge variant="purple">Modo Estudiante</Badge>
        </div>

        <div
          aria-hidden="true"
          className="grid h-8 w-8 place-items-center rounded-full bg-primary text-on-primary"
        >
          <Icon name="person" className="text-[18px]" />
        </div>
      </div>
    </header>
  )
}
