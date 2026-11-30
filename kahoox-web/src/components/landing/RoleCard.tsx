import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { buttonStyles } from '../ui/buttonStyles'
import { Badge } from '../ui/Badge'
import { Icon } from '../ui/Icon'

type RoleTone = 'purple' | 'blue'

type RoleCardProps = {
  tone: RoleTone
  icon: string
  iconMobile?: string
  badge: string
  badgeMobile?: string
  title: string
  description: string
  descriptionMobile?: string
  ctaLabel: string
  ctaIcon: string
  ctaIconMobile?: string
  href: string
}

const toneStyles: Record<
  RoleTone,
  { icon: string; button: 'primary' | 'blue' }
> = {
  purple: {
    icon: 'bg-primary-fixed text-on-primary-fixed',
    button: 'primary',
  },
  blue: {
    icon: 'bg-secondary-fixed text-on-secondary-fixed',
    button: 'blue',
  },
}

export function RoleCard({
  tone,
  icon,
  iconMobile,
  badge,
  badgeMobile,
  title,
  description,
  descriptionMobile,
  ctaLabel,
  ctaIcon,
  ctaIconMobile,
  href,
}: RoleCardProps) {
  const styles = toneStyles[tone]

  return (
    <article className="group flex flex-col justify-between rounded-xl bg-surface-container-lowest p-6 shadow-md transition-all duration-200 md:min-h-[340px] md:p-8 md:shadow-lg md:hover:-translate-y-1 md:hover:shadow-xl">
      <div>
        <div className="mb-5 flex items-start justify-between gap-4 md:mb-6 md:items-center">
          <div
            className={cn(
              'grid h-14 w-14 shrink-0 place-items-center rounded-xl transition-transform duration-200 md:h-16 md:w-16 md:group-hover:scale-105',
              styles.icon,
            )}
          >
            {iconMobile ? (
              <>
                <Icon
                  name={iconMobile}
                  filled
                  className="text-[30px] md:hidden"
                />
                <Icon
                  name={icon}
                  filled
                  className="hidden text-4xl md:inline-block"
                />
              </>
            ) : (
              <Icon name={icon} filled className="text-[30px] md:text-4xl" />
            )}
          </div>

          <Badge variant="neutral" className="rounded-lg md:hidden">
            {badgeMobile ?? badge}
          </Badge>
          <Badge variant="neutral" uppercase className="hidden md:inline-flex">
            {badge}
          </Badge>
        </div>

        <h2 className="font-display text-headline-sm font-bold text-on-surface md:text-headline-lg md:font-extrabold">
          {title}
        </h2>

        {descriptionMobile ? (
          <>
            <p className="mt-1 font-body text-body-md text-on-surface-variant md:hidden">
              {descriptionMobile}
            </p>
            <p className="mt-2 hidden font-body text-body-lg text-on-surface-variant md:block">
              {description}
            </p>
          </>
        ) : (
          <p className="mt-1 font-body text-body-md text-on-surface-variant md:mt-2 md:text-body-lg">
            {description}
          </p>
        )}
      </div>

      <Link
        to={href}
        className={buttonStyles({
          variant: styles.button,
          size: 'lg',
          fullWidth: true,
          justify: 'between',
          className: 'mt-6 md:mt-8',
        })}
      >
        <span>{ctaLabel}</span>
        <span className="md:hidden">
          <Icon
            name={ctaIconMobile ?? ctaIcon}
            className="text-[22px]"
          />
        </span>
        <span className="hidden md:inline">
          <Icon name={ctaIcon} className="text-[22px]" />
        </span>
      </Link>
    </article>
  )
}
