import type { JoinedPlayer } from '../../data/liveRoom'
import { PlayerAvatar } from '../game/PlayerAvatar'
import { Icon } from '../ui/Icon'
import { ThemeToggle } from '../ui/ThemeToggle'

type StudentGameHeaderProps = {
  title: string
  player: JoinedPlayer
  onBack?: () => void
}

export function StudentGameHeader({
  title,
  player,
  onBack,
}: StudentGameHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/90 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl md:hidden">
      <div className="flex h-16 items-center gap-2 px-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Salir de la sala"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-on-surface transition-colors hover:bg-surface-container"
          >
            <Icon name="arrow_back" className="text-[24px]" />
          </button>
        ) : (
          <span className="w-2" />
        )}
        <span className="font-display text-[22px] font-extrabold tracking-[-0.03em] text-ink-primary">
          kahux
        </span>
        <span className="min-w-0 flex-1 truncate font-display text-title-lg text-on-surface">
          {title}
        </span>
        <ThemeToggle />
        <PlayerAvatar
          initials={player.initials}
          color={player.avatarColor}
          variant="solid"
          className="mr-2"
        />
      </div>
    </header>
  )
}
