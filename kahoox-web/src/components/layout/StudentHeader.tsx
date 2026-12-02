import { Link } from 'react-router-dom'
import type { JoinedPlayer } from '../../data/liveRoom'
import { Logo } from '../brand/Logo'
import { PlayerAvatar } from '../game/PlayerAvatar'
import { Badge } from '../ui/Badge'
import { ThemeToggle } from '../ui/ThemeToggle'

type StudentHeaderProps = {
  /** Jugador de la partida; antes de crear el perfil no hay ninguno. */
  player?: JoinedPlayer
}

export function StudentHeader({ player }: StudentHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden bg-surface/90 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl md:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/"
            aria-label="Volver al inicio"
            className="inline-flex shrink-0 rounded-lg"
          >
            <Logo size="xs" />
          </Link>
          <Badge variant="purple">Modo estudiante</Badge>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {player ? (
            <span className="flex items-center gap-2 rounded-full bg-surface-container-low py-1 pr-4 pl-1">
              <PlayerAvatar
                initials={player.initials}
                color={player.avatarColor}
                variant="solid"
              />
              <span className="max-w-40 truncate font-display text-label-md text-on-surface">
                {player.nickname}
              </span>
            </span>
          ) : null}
        </div>
      </div>
    </header>
  )
}
