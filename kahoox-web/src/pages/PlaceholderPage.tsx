import { Link } from 'react-router-dom'
import { Logo } from '../components/brand/Logo'
import { buttonStyles } from '../components/ui/buttonStyles'
import { Icon } from '../components/ui/Icon'

type PlaceholderPageProps = {
  title: string
  description?: string
}

export function PlaceholderPage({
  title,
  description = 'Esta pantalla se implementará en el siguiente paso del plan.',
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 py-6 md:px-6 md:py-10">
        <Link
          to="/"
          aria-label="Volver al inicio"
          className="inline-flex w-fit rounded-lg"
        >
          <Logo />
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-lg rounded-2xl bg-surface-container-lowest p-6 text-center shadow-lg md:p-10">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-fixed text-on-primary-fixed">
              <Icon name="construction" filled className="text-[28px]" />
            </div>
            <h1 className="mt-5 font-display text-headline-sm font-bold text-on-surface md:text-headline-md">
              {title}
            </h1>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              {description}
            </p>
            <Link
              to="/"
              className={buttonStyles({
                variant: 'primary',
                size: 'md',
                className: 'mt-6',
              })}
            >
              <Icon name="arrow_back" className="text-[20px]" />
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
