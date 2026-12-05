import { useAuth } from '../lib/auth/useAuth'
import { Logo } from '../components/brand/Logo'
import { RoleCard } from '../components/landing/RoleCard'
import { Badge } from '../components/ui/Badge'
import { ThemeToggle } from '../components/ui/ThemeToggle'

export function LandingPage() {
  const { user } = useAuth()
  return (
    <div className="min-h-svh bg-surface">
      <main className="relative mx-auto flex min-h-svh w-full max-w-[1120px] flex-col px-4 py-6 md:p-8 lg:py-12">
        <header className="flex items-center justify-between md:flex-col md:justify-center">
          <Logo />
          <div className="flex items-center gap-1">
            <Badge variant="purple" className="md:hidden">
              En vivo
            </Badge>
            <ThemeToggle className="md:absolute md:top-8 md:right-8 lg:top-12" />
          </div>
        </header>

        <section className="mt-6 flex flex-col gap-1.5 md:mt-10 md:items-center md:gap-0 md:text-center">
          <Badge variant="purple" uppercase className="hidden md:inline-flex">
            Plataforma de aula en vivo
          </Badge>

          <h1 className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:mt-4 md:text-display-lg">
            ¿Cómo quieres entrar?
          </h1>

          <p className="font-body text-body-md text-on-surface-variant md:mt-2 md:max-w-xl md:text-body-lg">
            <span className="md:hidden">
              Elige tu rol para comenzar la partida.
            </span>
            <span className="hidden md:inline">
              Selecciona tu perfil para comenzar la sesión interactiva en el
              aula.
            </span>
          </p>
        </section>

        <section
          aria-label="Selección de rol"
          className="mt-6 grid w-full grid-cols-1 gap-4 md:mt-9 md:grid-cols-2 md:gap-8"
        >
          <RoleCard
            tone="purple"
            icon="school"
            badge="Docente"
            badgeMobile="Anfitrión"
            title="Soy docente"
            description="Crea cuestionarios, lanza salas en vivo y analiza resultados."
            descriptionMobile="Crea cuestionarios y dirige partidas en vivo."
            ctaLabel="Ir al portal docente"
            ctaIcon="arrow_forward"
            href={user ? '/docente' : '/docente/login'}
          />

          <RoleCard
            tone="blue"
            icon="bolt"
            iconMobile="sports_esports"
            badge="Estudiante"
            badgeMobile="Jugador"
            title="Soy estudiante"
            description="Únete a una partida en vivo con el código de sala."
            descriptionMobile="Únete a una sala con tu código de 6 dígitos."
            ctaLabel="Unirse con código"
            ctaIcon="sports_esports"
            ctaIconMobile="pin"
            href="/estudiante/unirse"
          />
        </section>

        <footer className="mt-8 hidden items-center justify-center gap-4 text-on-surface-variant md:mt-14 md:flex">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full bg-primary-container"
            />
            <span className="font-display text-label-md font-bold">
              Acceso rápido
            </span>
          </div>
          <span aria-hidden="true" className="font-body text-body-sm">
            •
          </span>
          <span className="font-body text-body-sm">
            Sin registro previo para estudiantes
          </span>
        </footer>
      </main>
    </div>
  )
}
