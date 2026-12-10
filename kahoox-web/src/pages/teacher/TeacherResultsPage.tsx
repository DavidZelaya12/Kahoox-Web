import { Link, Navigate, useParams } from 'react-router-dom'
import { Podium } from '../../components/game/Podium'
import { TeacherBottomNav } from '../../components/layout/TeacherBottomNav'
import { TeacherFooter } from '../../components/layout/TeacherFooter'
import { TeacherHeader } from '../../components/layout/TeacherHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Icon } from '../../components/ui/Icon'
import { correctAnswers } from '../../lib/api/gameMapping'
import { toQuestionAccuracy, toResultPlayer } from '../../lib/api/gameMapping'
import { ApiError } from '../../lib/api/http'
import { displayTitle } from '../../lib/api/quizMapping'
import { GAME_STATUS } from '../../lib/api/types'
import {
  useGameInfo,
  useGameResults,
  useHistorySessions,
} from '../../lib/api/useGames'
import { cn } from '../../lib/cn'
import { downloadCsv } from '../../lib/downloadCsv'
import { GameArt } from '../../components/game/GameArt'
import { formatNumber, pluralize } from '../../lib/format'

function accuracyTone(value: number) {
  if (value >= 80) return { bar: 'bg-primary', text: 'text-on-surface' }
  if (value >= 60) return { bar: 'bg-secondary', text: 'text-on-surface' }
  return { bar: 'bg-error', text: 'text-ink-error' }
}

const exitLink = {
  to: '/docente/historial',
  icon: 'history',
  label: 'Ver historial de sesiones',
}

type ResultsStatusProps =
  | { kind: 'loading' }
  | {
      kind: 'empty' | 'error'
      title: string
      description: string
      onRetry?: () => void
    }

function ResultsStatus(props: ResultsStatusProps) {
  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="historial" />
      <main className="flex flex-1 items-center justify-center px-4 pt-16 pb-28 md:pb-0">
        {props.kind === 'loading' ? (
          <p
            role="status"
            className="flex items-center gap-2 font-display text-label-lg text-on-surface-variant"
          >
            <Icon
              name="progress_activity"
              className="animate-spin text-[24px] motion-reduce:animate-none"
            />
            Cargando resultados…
          </p>
        ) : (
          <div
            role={props.kind === 'error' ? 'alert' : undefined}
            className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm"
          >
            <Icon
              name={props.kind === 'error' ? 'cloud_off' : 'leaderboard'}
              className="text-[40px] text-ink-primary"
            />
            <h1 className="font-display text-headline-sm text-on-surface">
              {props.title}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {props.description}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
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
                to={exitLink.to}
                className={buttonStyles({ size: 'md', className: 'gap-2' })}
              >
                <Icon name={exitLink.icon} className="text-[20px]" />
                {exitLink.label}
              </Link>
            </div>
          </div>
        )}
      </main>
      <TeacherFooter />
      <TeacherBottomNav active="historial" />
    </div>
  )
}

export function TeacherResultsPage() {
  const { pin = '' } = useParams()
  const { data: info } = useGameInfo(pin)
  const liveInProgress =
    info?.status === GAME_STATUS.lobby || info?.status === GAME_STATUS.running
  const { data: results, error, mutate } = useGameResults(pin, !liveInProgress)
  const { sessions } = useHistorySessions()

  if (liveInProgress) {
    const screen = info.status === GAME_STATUS.lobby ? 'espera' : 'en-vivo'
    return <Navigate to={`/docente/salas/${pin}/${screen}`} replace />
  }
  if (error instanceof ApiError && error.status === 404) {
    return (
      <ResultsStatus
        kind="empty"
        title="No encontramos esta sesión"
        description="Puede que se haya eliminado o que el enlace no sea correcto."
      />
    )
  }
  if (!results && error) {
    return (
      <ResultsStatus
        kind="error"
        title="No pudimos cargar los resultados"
        description="Revisa tu conexión e inténtalo de nuevo."
        onRetry={() => void mutate()}
      />
    )
  }
  if (!results) return <ResultsStatus kind="loading" />

  const questionCount = results.question_count
  const playerCount = results.participant_count
  const leaderboard = results.leaderboard.map((row) =>
    toResultPlayer(row, questionCount),
  )
  // Con empates el API repite el puesto: el podio usa el orden de la lista.
  const podium = leaderboard
    .slice(0, 3)
    .map((player, index) => ({ ...player, rank: index + 1 }))
  const accuracy = toQuestionAccuracy(results)
  const average = Math.round(results.accuracy * 100)
  const hasAnswers = results.total_answers > 0
  const hardest = [...accuracy].sort((a, b) => a.accuracy - b.accuracy)[0]
  const easiest = [...accuracy].sort((a, b) => b.accuracy - a.accuracy)[0]
  const title =
    displayTitle(results.question_set_title) || 'Cuestionario sin título'
  const dateLabel = sessions?.find((session) => session.pin === pin)?.dateLabel

  function exportCsv() {
    downloadCsv(`resultados-${pin}.csv`, [
      ['Puesto', 'Estudiante', 'Aciertos', 'Puntos'],
      ...leaderboard.map((player) => [
        player.rank,
        player.nickname,
        `${correctAnswers(player, questionCount)}/${questionCount}`,
        player.score,
      ]),
      [],
      ['Pregunta', 'Enunciado', 'Precisión'],
      ...accuracy.map((item) => [item.label, item.prompt, `${item.accuracy}%`]),
    ])
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <TeacherHeader active="historial" />

      <main className="flex flex-1 flex-col pt-16 pb-28 md:pb-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-primary-container p-6 text-on-primary shadow-lg md:flex-row md:items-end md:justify-between md:bg-transparent md:p-0 md:text-on-surface md:shadow-none">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="amber"
                  className="md:bg-primary-fixed md:text-on-primary-fixed md:uppercase"
                >
                  <GameArt name="trophy" className="h-5 w-5 md:hidden" />
                  Sesión finalizada
                </Badge>
                <span className="font-display text-label-md text-on-primary-muted md:text-on-surface-variant">
                  {dateLabel ? `${dateLabel} · ` : ''}
                  {pluralize(questionCount, 'pregunta', 'preguntas')} ·{' '}
                  {pluralize(playerCount, 'estudiante', 'estudiantes')}
                </span>
              </div>
              <h1 className="font-display text-headline-lg-mobile md:text-display-lg">
                Resultados finales
              </h1>
              <p className="truncate font-body text-body-md text-on-primary-muted md:text-on-surface-variant">
                Cuestionario: {title}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3 md:hidden">
                <div className="rounded-lg bg-black/20 p-3">
                  <span className="block font-display text-label-sm text-on-primary-muted">
                    Precisión media
                  </span>
                  <span className="font-display text-headline-sm">
                    {average}%
                  </span>
                </div>
                <div className="rounded-lg bg-black/20 p-3">
                  <span className="block font-display text-label-sm text-on-primary-muted">
                    Preguntas
                  </span>
                  <span className="font-display text-headline-sm">
                    {questionCount}
                  </span>
                </div>
              </div>
            </div>
            <div className="hidden gap-3 md:flex">
              <Button
                variant="neutral"
                size="md"
                onClick={exportCsv}
                className="min-h-12 gap-2"
              >
                <Icon name="download" className="text-[20px]" />
                Descargar CSV
              </Button>
              <Link
                to={exitLink.to}
                className={buttonStyles({
                  size: 'md',
                  className: 'min-h-12 gap-2',
                })}
              >
                <Icon name={exitLink.icon} className="text-[20px]" />
                {exitLink.label}
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="podium-heading"
            className="flex flex-col gap-6 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:items-center md:p-10"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="podium-heading"
                className="inline-flex items-center gap-2 font-display text-title-lg text-on-surface md:rounded-full md:bg-surface-container md:px-4 md:py-1.5 md:text-label-md md:uppercase"
              >
                <GameArt
                  name="trophy"
                  className="hidden h-6 w-6 md:inline-block"
                />
                Podio de ganadores
              </h2>
              <Badge variant="purple" className="md:hidden">
                <Icon name="star" className="text-[14px]" />
                Top 3
              </Badge>
            </div>
            {podium.length > 0 ? (
              <Podium players={podium} questionCount={questionCount} />
            ) : (
              <p className="font-body text-body-md text-on-surface-variant">
                Nadie se unió a esta partida.
              </p>
            )}
          </section>

          <div className="grid grid-cols-1 items-start gap-4 md:gap-8 lg:grid-cols-12">
            <section
              aria-labelledby="ranking-heading"
              className="flex flex-col gap-4 md:rounded-xl md:bg-surface-container-lowest md:p-6 md:shadow-sm lg:col-span-7"
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <h2
                  id="ranking-heading"
                  className="inline-flex items-center gap-2 font-display text-title-lg text-on-surface md:text-headline-sm"
                >
                  <Icon
                    name="leaderboard"
                    className="hidden text-[24px] text-ink-primary md:inline-block"
                  />
                  Clasificación general
                </h2>
                <Badge>
                  {pluralize(playerCount, 'estudiante', 'estudiantes')}
                </Badge>
              </div>

              {leaderboard.length <= 3 ? (
                <p className="px-1 font-body text-body-sm text-on-surface-variant md:hidden">
                  {leaderboard.length
                    ? 'Todos los estudiantes están en el podio.'
                    : 'Nadie se unió a esta partida.'}
                </p>
              ) : null}
              <ol className="flex flex-col gap-2 md:hidden">
                {leaderboard.slice(3).map((player) => (
                  <li
                    key={player.id}
                    className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-container-high font-display text-title-lg text-on-surface-variant">
                      {player.rank}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-display text-title-lg text-on-surface">
                        {player.nickname}
                      </span>
                      <span className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
                        {correctAnswers(player, questionCount)}/{questionCount}{' '}
                        aciertos
                        <Badge className="px-2 py-0">{player.accuracy}%</Badge>
                      </span>
                    </span>
                    <span className="flex flex-col items-end font-display leading-none">
                      <span className="text-title-lg text-ink-primary tabular-nums">
                        {formatNumber(player.score)}
                      </span>
                      <span className="text-label-sm text-on-surface-variant">
                        pts
                      </span>
                    </span>
                  </li>
                ))}
              </ol>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-surface-container-low font-display text-label-sm text-on-surface-variant uppercase">
                      <th scope="col" className="rounded-l-lg px-4 py-3">
                        #
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Estudiante
                      </th>
                      <th scope="col" className="px-4 py-3 text-center">
                        Aciertos
                      </th>
                      <th
                        scope="col"
                        className="rounded-r-lg px-4 py-3 text-right"
                      >
                        Puntos
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((player, index) => (
                      <tr
                        key={player.id}
                        className={cn(
                          index % 2 === 1 && 'bg-surface-container-low/60',
                        )}
                      >
                        <td
                          className={cn(
                            'px-4 py-4 font-display text-label-lg',
                            player.rank <= 3
                              ? 'text-on-tertiary-container'
                              : 'text-on-surface-variant',
                          )}
                        >
                          {player.rank}
                        </td>
                        <th
                          scope="row"
                          className={cn(
                            'px-4 py-4 font-display',
                            player.rank <= 3
                              ? 'text-title-lg text-on-surface'
                              : 'text-body-md font-semibold text-on-surface',
                          )}
                        >
                          {player.nickname}
                        </th>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-0.5 font-display text-label-sm tabular-nums',
                              player.rank === 1
                                ? 'bg-primary-fixed text-on-primary-fixed'
                                : player.rank <= 3
                                  ? 'bg-secondary-fixed text-on-secondary-fixed'
                                  : 'text-on-surface-variant',
                            )}
                          >
                            {correctAnswers(player, questionCount)}/
                            {questionCount}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right font-display text-title-lg text-on-surface tabular-nums">
                          {formatNumber(player.score)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section
              aria-labelledby="accuracy-heading"
              className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm md:p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="accuracy-heading"
                  className="inline-flex items-center gap-2 font-display text-title-lg text-on-surface md:text-headline-sm"
                >
                  <Icon
                    name="bar_chart"
                    className="text-[24px] text-ink-secondary"
                  />
                  Precisión por pregunta
                </h2>
                <Badge variant="blue">{average}% promedio</Badge>
              </div>
              <ol className="flex flex-col gap-3">
                {accuracy.map((item) => {
                  const tone = accuracyTone(item.accuracy)
                  return (
                    <li
                      key={item.questionId}
                      className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4"
                    >
                      <span className="flex items-center justify-between gap-3 md:contents">
                        <span className="min-w-0 truncate font-body text-body-sm text-on-surface md:w-10 md:shrink-0 md:font-display md:text-label-md">
                          <span className="md:hidden">
                            {item.label}. {item.prompt}
                          </span>
                          <span
                            className="hidden md:inline"
                            title={item.prompt}
                          >
                            {item.label}
                          </span>
                        </span>
                        <span
                          className={cn(
                            'font-display text-label-md tabular-nums md:order-last md:w-12 md:text-right',
                            tone.text,
                          )}
                        >
                          {item.accuracy}%
                        </span>
                      </span>
                      <span
                        role="progressbar"
                        aria-label={`${item.label}: ${item.prompt}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={item.accuracy}
                        className="block h-2.5 overflow-hidden rounded-full md:flex-1 bg-surface-container-high"
                      >
                        <span
                          className={cn('block h-full rounded-full', tone.bar)}
                          style={{ width: `${item.accuracy}%` }}
                        />
                      </span>
                    </li>
                  )
                })}
              </ol>
              {!hasAnswers ? (
                <p className="rounded-lg bg-surface-container-low px-4 py-3 font-body text-body-sm text-on-surface-variant">
                  Esta partida no registró respuestas.
                </p>
              ) : hardest && easiest ? (
                <p className="flex flex-wrap justify-between gap-2 rounded-lg bg-surface-container-low px-4 py-3 font-body text-body-sm text-on-surface-variant">
                  <span>
                    Pregunta más difícil:{' '}
                    <strong className="font-display text-on-surface">
                      {hardest.label} ({hardest.accuracy}%)
                    </strong>
                  </span>
                  <span>
                    Más fácil:{' '}
                    <strong className="font-display text-on-surface">
                      {easiest.label} ({easiest.accuracy}%)
                    </strong>
                  </span>
                </p>
              ) : null}
            </section>
          </div>

          <div className="flex flex-col gap-3 md:items-center">
            <Link
              to={exitLink.to}
              className={buttonStyles({
                size: 'lg',
                fullWidth: true,
                className: 'gap-2 md:w-auto md:px-10',
              })}
            >
              <Icon name={exitLink.icon} className="text-[22px]" />
              {exitLink.label}
            </Link>
            <Button
              variant="neutral"
              size="md"
              onClick={exportCsv}
              className="gap-2 md:hidden"
            >
              <Icon name="download" className="text-[20px]" />
              Descargar CSV
            </Button>
          </div>
        </div>
      </main>

      <TeacherFooter />
      <TeacherBottomNav active="historial" />
    </div>
  )
}
