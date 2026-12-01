import type { ReactNode } from 'react'
import type { JoinedPlayer } from '../../data/liveRoom'
import { cn } from '../../lib/cn'
import { useOnline } from '../../lib/useOnline'
import { Icon } from '../ui/Icon'
import { StudentFooter } from './StudentFooter'
import { StudentGameHeader } from './StudentGameHeader'
import { StudentHeader } from './StudentHeader'

type StudentGameLayoutProps = {
  title: string
  player: JoinedPlayer
  onBack?: () => void
  decorated?: boolean
  className?: string
  children: ReactNode
}

export function StudentGameLayout({
  title,
  player,
  onBack,
  decorated = false,
  className,
  children,
}: StudentGameLayoutProps) {
  const online = useOnline()

  return (
    <div className="relative flex min-h-svh flex-col overflow-x-clip bg-surface">
      <StudentHeader />
      <StudentGameHeader title={title} player={player} onBack={onBack} />

      {decorated ? (
        <div aria-hidden="true" className="pointer-events-none hidden lg:block">
          <span className="absolute top-48 left-[6%] h-48 w-48 rounded-full bg-primary-fixed/50" />
          <span className="absolute top-64 right-[8%] h-40 w-40 rotate-12 rounded-3xl bg-secondary-fixed/50" />
          <span className="absolute bottom-48 left-[10%] h-0 w-0 border-x-[90px] border-b-[150px] border-x-transparent border-b-tertiary-fixed/50" />
          <span className="absolute right-[10%] bottom-40 h-36 w-36 rounded-full bg-primary-fixed/70" />
        </div>
      ) : null}

      <main
        className={cn(
          'relative flex flex-1 flex-col px-4 pt-20 pb-8 md:px-6 md:pt-28 md:pb-12',
          className,
        )}
      >
        {!online ? (
          <p
            role="alert"
            className="mx-auto mb-4 flex w-full max-w-3xl items-center gap-2 rounded-lg bg-tertiary-fixed px-4 py-3 font-display text-label-md text-on-tertiary-fixed"
          >
            <Icon name="wifi_off" className="text-[20px]" />
            Sin conexión. Intentaremos reconectarte automáticamente.
          </p>
        ) : null}
        {children}
      </main>

      <StudentFooter />
    </div>
  )
}
