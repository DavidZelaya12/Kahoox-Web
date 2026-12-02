import { Icon } from '../ui/Icon'

type DemoControlsProps = {
  description: string
  actionLabel: string
  onAction: () => void
}

// Sin backend, el estudiante depende de que alguien avance la sala. Este panel
// permite probar el flujo en una sola pestaña y se identifica como demo.
export function DemoControls({
  description,
  actionLabel,
  onAction,
}: DemoControlsProps) {
  return (
    <aside
      aria-label="Controles de demostración"
      className="flex flex-col gap-2 rounded-xl border-2 border-dashed border-outline-variant px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex items-start gap-2 font-body text-body-sm text-on-surface-variant">
        <Icon name="science" className="mt-0.5 text-[18px] text-ink-primary" />
        <span>
          <strong className="font-display text-label-md text-on-surface">
            Modo demo.
          </strong>{' '}
          {description}
        </span>
      </p>
      <button
        type="button"
        onClick={onAction}
        className="min-h-10 shrink-0 rounded-lg bg-surface-container px-4 font-display text-label-md text-ink-primary transition-colors hover:bg-surface-container-high"
      >
        {actionLabel}
      </button>
    </aside>
  )
}
