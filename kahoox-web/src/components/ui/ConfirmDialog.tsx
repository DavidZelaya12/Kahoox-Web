import { useEffect, useId, useRef } from 'react'
import { Button, type ButtonVariant } from './Button'
import { Icon } from './Icon'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  icon?: string
  confirmVariant?: ButtonVariant
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  icon = 'help',
  confirmVariant = 'primary',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-inverse-surface/50"
    >
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <span
          aria-hidden="true"
          className={
            confirmVariant === 'danger'
              ? 'grid h-12 w-12 place-items-center rounded-full bg-error-container text-on-error-container'
              : 'grid h-12 w-12 place-items-center rounded-full bg-primary-fixed text-on-primary-fixed'
          }
        >
          <Icon name={icon} className="text-[24px]" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-display text-headline-sm">
            {title}
          </h2>
          <p
            id={descriptionId}
            className="font-body text-body-sm text-on-surface-variant"
          >
            {description}
          </p>
        </div>
        <div className="mt-2 grid w-full grid-cols-2 gap-3">
          <Button variant="neutral" size="md" onClick={onClose} autoFocus>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} size="md" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
