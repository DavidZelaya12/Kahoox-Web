import type { Player } from '../../data/types'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { GameArt } from './GameArt'
import { medalFor } from './gameArtSources'
import { formatNumber } from '../../lib/format'

type LeaderboardRowProps = {
  player: Player
  isYou?: boolean
  showDelta?: boolean
  detail?: string
  compact?: boolean
}

export function RankDelta({ player }: { player: Player }) {
  const delta = (player.previousRank ?? player.rank) - player.rank

  if (delta === 0) {
    return (
      <span className="inline-flex min-w-12 items-center justify-center gap-0.5 rounded-full bg-surface-container-high px-2 py-0.5 font-display text-label-md text-on-surface-variant">
        <Icon name="remove" className="text-[16px]" />
        <span className="sr-only">Sin cambios</span>
      </span>
    )
  }

  const up = delta > 0
  return (
    <span
      className={cn(
        'inline-flex min-w-12 items-center justify-center gap-0.5 rounded-full px-2 py-0.5 font-display text-label-md tabular-nums',
        up
          ? 'bg-secondary-fixed text-on-secondary-fixed'
          : 'bg-error-container text-on-error-container',
      )}
    >
      <Icon
        name={up ? 'arrow_upward' : 'arrow_downward'}
        className="text-[16px]"
      />
      <span className="sr-only">{up ? 'Sube' : 'Baja'}</span>
      {up ? `+${delta}` : delta}
    </span>
  )
}

export function LeaderboardRow({
  player,
  isYou = false,
  showDelta = true,
  detail,
  compact = false,
}: LeaderboardRowProps) {
  const isLeader = player.rank === 1
  const medal = medalFor(player.rank)

  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-xl shadow-sm md:gap-5',
        compact ? 'p-3' : 'p-4 md:px-8 md:py-6',
        isLeader
          ? 'bg-tertiary-fixed text-on-tertiary-fixed md:bg-primary md:text-on-primary md:shadow-lg'
          : player.rank <= 3
            ? 'bg-surface-container-lowest text-on-surface'
            : 'bg-surface-container-lowest text-on-surface md:bg-surface-container-low md:shadow-none',
        isYou && 'ring-2 ring-ink-primary ring-offset-2 ring-offset-surface',
      )}
    >
      <span
        className={cn(
          'grid shrink-0 place-items-center rounded-lg font-display font-extrabold tabular-nums',
          compact
            ? 'h-10 w-10 text-title-lg'
            : 'h-12 w-12 text-headline-sm md:h-16 md:w-16 md:text-headline-lg',
          isLeader
            ? 'bg-surface-container-lowest text-on-surface md:bg-tertiary-fixed md:text-on-tertiary-fixed'
            : player.rank <= 3
              ? 'bg-primary-fixed text-on-primary-fixed'
              : 'bg-surface-container-high text-on-surface-variant',
        )}
      >
        {medal ? (
          <>
            <GameArt
              name={medal}
              className={compact ? 'h-8 w-8' : 'h-9 w-9 md:h-12 md:w-12'}
            />
            <span className="sr-only">{player.rank}</span>
          </>
        ) : (
          player.rank
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cn(
            'flex min-w-0 items-center gap-2 font-display',
            compact ? 'text-label-lg' : 'text-title-lg md:text-headline-md',
          )}
        >
          <span className="truncate">{player.nickname}</span>
          {isYou ? (
            <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-label-sm text-on-primary">
              Tú
            </span>
          ) : null}
          {isLeader && !compact ? (
            <GameArt name="trophy" className="hidden h-8 w-8 md:inline-block" />
          ) : null}
        </span>
        <span className="flex flex-wrap items-center gap-2 font-body text-body-sm opacity-80">
          {showDelta ? (
            <span className={cn(!compact && 'md:hidden')}>
              <RankDelta player={player} />
            </span>
          ) : null}
          {detail ?? `Racha x${player.streak}`}
        </span>
      </div>

      {showDelta && !compact ? (
        <span className="hidden md:inline-flex">
          <RankDelta player={player} />
        </span>
      ) : null}

      <span className="flex shrink-0 flex-col items-end leading-none md:flex-row md:items-baseline md:gap-2">
        <span
          className={cn(
            'font-display font-extrabold tabular-nums',
            compact ? 'text-title-lg' : 'text-headline-sm md:text-headline-lg',
            !isLeader && 'text-ink-primary md:text-on-surface',
          )}
        >
          {formatNumber(player.score)}
        </span>
        <span className="font-display text-label-md opacity-80">pts</span>
      </span>
    </li>
  )
}
