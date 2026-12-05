import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

type HistoryStatusProps =
  { kind: 'loading' } | { kind: 'error'; onRetry: () => void }

/** Carga y error de la lista de sesiones (panel e historial). */
export function HistoryStatus(props: HistoryStatusProps) {
  if (props.kind === 'loading') {
    return (
      <div className="flex flex-col gap-2" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-xl bg-surface-container-low motion-reduce:animate-none md:h-16"
          />
        ))}
      </div>
    )
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 rounded-xl bg-error-container px-6 py-10 text-center text-on-error-container"
    >
      <Icon name="cloud_off" className="text-[40px]" />
      <p className="font-display text-title-lg">
        No pudimos cargar tus sesiones
      </p>
      <p className="max-w-sm font-body text-body-sm">
        Revisa tu conexión e inténtalo de nuevo.
      </p>
      <Button
        variant="neutral"
        size="md"
        onClick={props.onRetry}
        className="mt-3 gap-2"
      >
        <Icon name="refresh" className="text-[20px]" />
        Reintentar
      </Button>
    </div>
  )
}
