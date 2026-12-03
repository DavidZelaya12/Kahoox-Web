import { useMemo, useState } from 'react'
import { COVER_CATEGORIES, type QuizCoverOption } from '../../data/coverCatalog'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'
import { Modal } from '../ui/Modal'

type CoverPickerProps = {
  open: boolean
  value: string
  onChange: (key: string) => void
  onClose: () => void
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function CoverOptionButton({
  option,
  isActive,
  onSelect,
}: {
  option: QuizCoverOption
  isActive: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isActive}
      onClick={onSelect}
      className={cn(
        'relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl p-2 font-display text-label-sm text-on-surface transition-colors hover:bg-surface-container',
        isActive && 'bg-surface-container ring-3 ring-ink-primary',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid h-14 w-14 place-items-center rounded-lg',
          option.palette.cover,
        )}
      >
        <option.Icon size={34} weight="duotone" />
      </span>
      <span className="line-clamp-2 w-full text-center leading-tight break-words hyphens-auto">
        {option.label}
      </span>
      {isActive ? (
        <Icon
          name="check_circle"
          filled
          className="absolute top-1 right-1 text-[18px] text-ink-primary"
        />
      ) : null}
    </button>
  )
}

export function CoverPicker({
  open,
  value,
  onChange,
  onClose,
}: CoverPickerProps) {
  const [query, setQuery] = useState('')

  const categories = useMemo(() => {
    const normalized = normalize(query)
    if (!normalized) return COVER_CATEGORIES
    return COVER_CATEGORIES.map((category) => ({
      ...category,
      options: normalize(category.label).includes(normalized)
        ? category.options
        : category.options.filter((option) =>
            normalize(option.label).includes(normalized),
          ),
    })).filter((category) => category.options.length > 0)
  }, [query])

  function close() {
    setQuery('')
    onClose()
  }

  return (
    <Modal open={open} title="Icono del cuestionario" onClose={close}>
      <div className="flex flex-col gap-4">
        <div className="relative">
          <label htmlFor="cover-search" className="sr-only">
            Buscar icono
          </label>
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[20px] text-on-surface-variant"
          />
          <input
            id="cover-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar: historia, música, ciencias…"
            autoComplete="off"
            className="h-11 w-full rounded-lg bg-surface-container-low pr-3 pl-10 font-body text-body-md text-on-surface placeholder:text-outline focus-visible:outline-primary-container"
          />
        </div>

        <div role="radiogroup" aria-label="Iconos disponibles">
          {categories.length > 0 ? (
            <div className="flex flex-col gap-5">
              {categories.map((category) => (
                <section key={category.label} className="flex flex-col gap-2">
                  <h3 className="font-display text-label-sm tracking-wider text-on-surface-variant uppercase">
                    {category.label}
                  </h3>
                  <div className="grid grid-cols-3 gap-1 sm:grid-cols-5 md:grid-cols-6">
                    {category.options.map((option) => (
                      <CoverOptionButton
                        key={option.key}
                        option={option}
                        isActive={option.key === value}
                        onSelect={() => {
                          setQuery('')
                          onChange(option.key)
                        }}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center font-body text-body-sm text-on-surface-variant">
              No hay iconos para “{query.trim()}”.
            </p>
          )}
        </div>

        <p className="font-body text-body-sm text-on-surface-variant">
          El icono se guarda en este navegador.
        </p>
      </div>
    </Modal>
  )
}
