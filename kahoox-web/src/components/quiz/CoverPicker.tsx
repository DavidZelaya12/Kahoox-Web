import type { QuizCoverTone } from '../../data/types'
import { COVER_OPTIONS } from '../../lib/quizCovers'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { Modal } from '../ui/Modal'
import { quizToneStyles } from './quizToneStyles'

type CoverPickerProps = {
  open: boolean
  value: QuizCoverTone
  onChange: (tone: QuizCoverTone) => void
  onClose: () => void
}

export function CoverPicker({
  open,
  value,
  onChange,
  onClose,
}: CoverPickerProps) {
  return (
    <Modal open={open} title="Icono del cuestionario" onClose={onClose}>
      <div
        role="radiogroup"
        aria-label="Icono del cuestionario"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        {COVER_OPTIONS.map((option) => {
          const style = quizToneStyles[option.tone]
          const isActive = option.tone === value
          return (
            <button
              key={option.tone}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(option.tone)}
              className={cn(
                'relative flex flex-col items-center gap-2 rounded-xl bg-surface-container-low p-4 font-display text-label-md text-on-surface transition-colors hover:bg-surface-container',
                isActive && 'ring-3 ring-ink-primary',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-16 w-16 place-items-center rounded-lg bg-gradient-to-br',
                  style.cover,
                )}
              >
                <Icon name={style.icon} filled className="text-[34px]" />
              </span>
              {option.label}
              {isActive ? (
                <Icon
                  name="check_circle"
                  filled
                  className="absolute top-2 right-2 text-[20px] text-ink-primary"
                />
              ) : null}
            </button>
          )
        })}
      </div>
      <p className="mt-4 font-body text-body-sm text-on-surface-variant">
        El icono se guarda en este navegador.
      </p>
    </Modal>
  )
}
