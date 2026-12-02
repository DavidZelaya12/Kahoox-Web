import type { Player } from '../../data/types'
import { correctAnswers } from '../../data/liveStats'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { PlayerAvatar } from './PlayerAvatar'
import { formatNumber } from '../../lib/format'

type PodiumProps = {
  players: Player[]
  questionCount: number
  highlightId?: string
}

const columnStyles: Record<number, { block: string; height: string }> = {
  1: {
    block: 'bg-tertiary-fixed-dim text-on-tertiary-fixed',
    height: 'h-36 md:h-48',
  },
  2: {
    block: 'bg-surface-container-high text-on-surface',
    height: 'h-24 md:h-36',
  },
  3: {
    block: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
    height: 'h-20 md:h-28',
  },
}

export function Podium({ players, questionCount, highlightId }: PodiumProps) {
  const byRank = (rank: number) =>
    players.find((player) => player.rank === rank)
  const order = [byRank(2), byRank(1), byRank(3)].filter(
    (player): player is Player => Boolean(player),
  )

  return (
    <ol className="mx-auto grid w-full max-w-3xl grid-cols-3 items-end gap-2 md:gap-6">
      {order.map((player) => {
        const style = columnStyles[player.rank]
        const isYou = player.id === highlightId

        return (
          <li
            key={player.id}
            className={cn(
              'flex min-w-0 flex-col items-center gap-1.5 text-center',
              player.rank === 1
                ? 'order-2'
                : player.rank === 2
                  ? 'order-1'
                  : 'order-3',
            )}
          >
            {player.rank === 1 ? (
              <Icon
                name="crown"
                filled
                className="text-[28px] text-on-tertiary-container md:text-[36px]"
              />
            ) : null}
            <PlayerAvatar
              initials={player.initials}
              color={player.avatarColor}
              variant={player.rank === 1 ? 'solid' : 'soft'}
              className={cn(
                player.rank === 1
                  ? 'h-14 w-14 text-title-lg md:h-16 md:w-16'
                  : 'h-11 w-11 md:h-12 md:w-12',
                isYou && 'ring-3 ring-ink-primary ring-offset-2',
              )}
            />
            <span className="w-full truncate font-display text-label-lg text-on-surface md:text-title-lg">
              {isYou ? 'Tú' : player.nickname}
            </span>
            <span
              className={cn(
                'font-display text-label-md tabular-nums',
                player.rank === 1 ? 'text-ink-primary' : 'text-on-surface-variant',
              )}
            >
              {formatNumber(player.score)} pts
            </span>
            <div
              className={cn(
                'mt-1 flex w-full flex-col items-center justify-between rounded-t-xl pt-3 pb-3',
                style.block,
                style.height,
              )}
            >
              <span className="font-display text-headline-lg font-extrabold md:text-display-lg">
                {player.rank}
                <span className="sr-only">.º puesto</span>
              </span>
              <span className="rounded-full bg-surface-container-lowest px-2.5 py-0.5 font-display text-label-sm text-on-surface">
                {correctAnswers(player, questionCount)}/{questionCount}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
