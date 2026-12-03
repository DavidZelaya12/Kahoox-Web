import { Link } from 'react-router-dom'
import { TeacherBottomNav } from '../layout/TeacherBottomNav'
import { TeacherFooter } from '../layout/TeacherFooter'
import { TeacherHeader } from '../layout/TeacherHeader'
import { Button } from '../ui/Button'
import { buttonStyles } from '../ui/buttonStyles'
import { Icon } from '../ui/Icon'

type EditorStatusProps =
  | { kind: 'loading'; label: string }
  | {
      kind: 'not-found' | 'error'
      title: string
      description: string
      backTo: string
      backLabel: string
      onRetry?: () => void
    }

/** Pantalla completa de carga, error o “no encontrado” de los editores. */
export function EditorStatus(props: EditorStatusProps) {
  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="cuestionarios" />
      <main className="flex flex-1 items-center justify-center px-4 pt-16 pb-28 md:pb-0">
        {props.kind === 'loading' ? (
          <p
            role="status"
            className="flex items-center gap-2 font-display text-label-lg text-on-surface-variant"
          >
            <Icon
              name="progress_activity"
              className="animate-spin text-[24px] text-ink-primary motion-reduce:animate-none"
            />
            {props.label}
          </p>
        ) : (
          <div
            role={props.kind === 'error' ? 'alert' : undefined}
            className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm"
          >
            <Icon
              name={props.kind === 'error' ? 'cloud_off' : 'search_off'}
              className="text-[40px] text-ink-primary"
            />
            <h1 className="font-display text-headline-sm text-on-surface">
              {props.title}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {props.description}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {props.onRetry ? (
                <Button
                  variant="neutral"
                  size="md"
                  onClick={props.onRetry}
                  className="gap-2"
                >
                  <Icon name="refresh" className="text-[20px]" />
                  Reintentar
                </Button>
              ) : null}
              <Link
                to={props.backTo}
                className={buttonStyles({ size: 'md', className: 'gap-2' })}
              >
                <Icon name="arrow_back" className="text-[20px]" />
                {props.backLabel}
              </Link>
            </div>
          </div>
        )}
      </main>
      <TeacherFooter />
      <TeacherBottomNav active="cuestionarios" />
    </div>
  )
}
