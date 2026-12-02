import { Link } from 'react-router-dom'
import type { HistorySession, Quiz } from '../../data/types'
import { cn } from '../../lib/cn'
import { quizToneStyles } from '../quiz/quizToneStyles'
import { Icon } from '../ui/Icon'

type SessionHistoryListProps = {
  sessions: HistorySession[]
  quizzes: Quiz[]
  showAccuracy?: boolean
}

function toneForQuiz(quizzes: Quiz[], quizId: string) {
  const quiz = quizzes.find((item) => item.id === quizId)
  return quizToneStyles[quiz?.coverTone ?? 'biology']
}

export function SessionHistoryList({
  sessions,
  quizzes,
  showAccuracy = false,
}: SessionHistoryListProps) {
  return (
    <>
      <ul className="flex flex-col gap-2 md:hidden">
        {sessions.map((session) => {
          const tone = toneForQuiz(quizzes, session.quizId)

          return (
            <li key={session.id}>
              <Link
                to={`/docente/salas/${session.pin}/resultados`}
                className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid h-12 w-12 shrink-0 place-items-center rounded-lg',
                    tone.tile,
                  )}
                >
                  <Icon name="emoji_events" className="text-[24px]" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 className="truncate font-display text-title-lg text-on-surface">
                    {session.quizTitle}
                  </h3>
                  <p className="flex flex-wrap items-center gap-x-2 font-body text-body-sm text-on-surface-variant">
                    <span className="whitespace-nowrap">
                      {session.playerCount} alumnos
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="whitespace-nowrap">
                      {session.dateLabel}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-secondary-fixed px-2 py-0.5 font-display text-label-sm text-on-secondary-fixed">
                      {session.accuracy}% aciertos
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-display text-label-sm text-ink-primary">
                      Ver reporte
                      <Icon name="chevron_right" className="text-[18px]" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="hidden overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant">
                <th
                  scope="col"
                  className="px-6 py-4 font-display text-label-md"
                >
                  Cuestionario
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 font-display text-label-md"
                >
                  Fecha
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 font-display text-label-md"
                >
                  Participantes
                </th>
                {showAccuracy ? (
                  <th
                    scope="col"
                    className="px-6 py-4 font-display text-label-md"
                  >
                    Precisión
                  </th>
                ) : null}
                <th
                  scope="col"
                  className="px-6 py-4 text-right font-display text-label-md"
                >
                  Acción
                </th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session, index) => (
                <tr
                  key={session.id}
                  className={cn(
                    'transition-colors hover:bg-surface-container-low',
                    index % 2 === 1 && 'bg-surface-container-low/40',
                  )}
                >
                  <th scope="row" className="px-6 py-4 font-normal">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2.5 w-2.5 shrink-0 rounded-full',
                          toneForQuiz(quizzes, session.quizId).dot,
                        )}
                      />
                      <span className="font-display text-title-lg text-on-surface">
                        {session.quizTitle}
                      </span>
                    </div>
                  </th>
                  <td className="px-6 py-4 font-body text-body-md whitespace-nowrap text-on-surface-variant">
                    {session.dateLabel}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary-fixed px-2 py-1 font-display text-label-md whitespace-nowrap text-on-secondary-fixed">
                      <Icon name="group" className="text-[16px]" />
                      {session.playerCount} estudiantes
                    </span>
                  </td>
                  {showAccuracy ? (
                    <td className="px-6 py-4 font-display text-label-lg text-on-surface tabular-nums">
                      {session.accuracy}%
                    </td>
                  ) : null}
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/docente/salas/${session.pin}/resultados`}
                      aria-label={`Ver resultados de ${session.quizTitle}, ${session.dateLabel}`}
                      className="inline-flex items-center gap-1 rounded-lg px-4 py-2 font-display text-label-md whitespace-nowrap text-ink-primary transition-colors hover:bg-primary-fixed/40 hover:text-ink-primary-hover"
                    >
                      Ver resultados
                      <Icon name="arrow_forward" className="text-[18px]" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
