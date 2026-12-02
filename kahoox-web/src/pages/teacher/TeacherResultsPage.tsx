import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Podium } from '../../components/game/Podium'
import {
  HostBottomNav,
  HostFooter,
  HostHeader,
} from '../../components/layout/HostChrome'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonStyles } from '../../components/ui/buttonStyles'
import { Icon } from '../../components/ui/Icon'
import {
  formatSessionDate,
  getHistorySessionByPin,
  saveHistorySession,
} from '../../data/historyStore'
import { useLiveRoom } from '../../data/liveRoom'
import {
  correctAnswers,
  getQuestionAccuracy,
  getTotalPlayers,
} from '../../data/liveStats'
import { mockFinalLeaderboard } from '../../data/mockData'
import { getQuiz } from '../../data/quizStore'
import { cn } from '../../lib/cn'
import { downloadCsv } from '../../lib/downloadCsv'
import { useHostMode } from '../../lib/hostMode'
import { formatNumber } from '../../lib/format'

function accuracyTone(value: number) {
  if (value >= 80) return { bar: 'bg-primary', text: 'text-on-surface' }
  if (value >= 60) return { bar: 'bg-secondary', text: 'text-on-surface' }
  return { bar: 'bg-error', text: 'text-ink-error' }
}

function useResultsExit() {
  const { isBlitz, mainPadding } = useHostMode()
  const exitLink = isBlitz
    ? { to: '/blitz', icon: 'bolt', label: 'Crear otro Blitz' }
    : {
        to: '/docente/historial',
        icon: 'history',
        label: 'Ver historial de sesiones',
      }
  return { mainPadding, exitLink }
}

function NoResults() {
  const { mainPadding, exitLink } = useResultsExit()
  return (
    <div className="flex min-h-svh flex-col bg-surface">
      <HostHeader active="historial" />
      <main
        className={`flex flex-1 items-center justify-center px-4 pt-16 ${mainPadding}`}
      >
        <div className="flex max-w-md flex-col items-center gap-3 rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
          <Icon name="leaderboard" className="text-[40px] text-ink-primary" />
          <h1 className="font-display text-headline-sm text-on-surface">
            Todavía no hay resultados
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Los resultados aparecen cuando una partida termina.
          </p>
          <Link
            to={exitLink.to}
            className={buttonStyles({ size: 'md', className: 'mt-2 gap-2' })}
          >
            <Icon name={exitLink.icon} className="text-[20px]" />
            {exitLink.label}
          </Link>
        </div>
      </main>
      <HostFooter />
      <HostBottomNav active="historial" />
    </div>
  )
}

export function TeacherResultsPage() {
  const { pin = '' } = useParams()
  const { isBlitz, roomPath, mainPadding } = useHostMode()
  const exit = useResultsExit()
  const room = useLiveRoom(pin)
  // Blitz no deja rastro: ni se busca ni se guarda en el historial.
  const archived = isBlitz ? undefined : getHistorySessionByPin(pin)
  const isLiveRoom = !archived || room.phase === 'finished'

  const quiz = isLiveRoom ? room.quiz : getQuiz(archived?.quizId ?? '')
  const questions = quiz?.questions ?? []
  const questionCount = questions.length
  const playerCount = isLiveRoom
    ? getTotalPlayers(room)
    : (archived?.playerCount ?? 0)
  const accuracy = getQuestionAccuracy(questions)
  const average = accuracy.length
    ? Math.round(
        accuracy.reduce((sum, item) => sum + item.accuracy, 0) /
          accuracy.length,
      )
    : 0
  const hardest = [...accuracy].sort((a, b) => a.accuracy - b.accuracy)[0]
  const easiest = [...accuracy].sort((a, b) => b.accuracy - a.accuracy)[0]
  const leaderboard = mockFinalLeaderboard
  const finishedLive = isLiveRoom && room.phase === 'finished'

  useEffect(() => {
    if (!finishedLive || isBlitz) return
    saveHistorySession({
      id: `session-live-${pin}`,
      pin,
      quizId: room.quiz.id,
      quizTitle: room.quiz.title || 'Cuestionario sin título',
      dateLabel: formatSessionDate(new Date()),
      playerCount: getTotalPlayers(room),
      accuracy: average,
    })
  }, [finishedLive, isBlitz, pin, room, average])

  if (
    isLiveRoom &&
    (room.phase === 'question' || room.phase === 'leaderboard')
  ) {
    return <Navigate to={roomPath(pin, 'en-vivo')} replace />
  }
  if (isLiveRoom && room.phase !== 'finished') return <NoResults />
  if (!quiz) return <NoResults />

  const title = quiz.title || 'Cuestionario sin título'
  const dateLabel = archived?.dateLabel ?? 'Hoy'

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
      <HostHeader active="historial" />

      <main className={`flex flex-1 flex-col pt-16 ${mainPadding}`}>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:gap-8 md:px-6 md:py-8 lg:px-8">
          <section className="relative flex flex-col gap-4 overflow-hidden rounded-xl bg-primary-container p-6 text-on-primary shadow-lg md:flex-row md:items-end md:justify-between md:bg-transparent md:p-0 md:text-on-surface md:shadow-none">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="amber"
                  className="md:bg-primary-fixed md:text-on-primary-fixed md:uppercase"
                >
                  <Icon name="trophy" className="text-[16px] md:hidden" />
                  Sesión finalizada
                </Badge>
                <span className="font-display text-label-md text-on-primary-muted md:text-on-surface-variant">
                  {dateLabel} · {questionCount} preguntas · {playerCount}{' '}
                  estudiantes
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
                to={exit.exitLink.to}
                className={buttonStyles({
                  size: 'md',
                  className:
                    'min-h-12 gap-2',
                })}
              >
                <Icon name={exit.exitLink.icon} className="text-[20px]" />
                {exit.exitLink.label}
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
                <Icon
                  name="trophy"
                  className="hidden text-[18px] md:inline-block"
                />
                Podio de ganadores
              </h2>
              <Badge variant="purple" className="md:hidden">
                <Icon name="star" className="text-[14px]" />
                Top 3
              </Badge>
            </div>
            <Podium players={leaderboard} questionCount={questionCount} />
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
                <Badge>{playerCount} estudiantes</Badge>
              </div>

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
              <p className="px-1 font-body text-body-sm text-on-surface-variant md:hidden">
                Mostrando los {leaderboard.length} primeros de {playerCount}{' '}
                estudiantes.
              </p>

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
                <p className="px-4 pt-3 font-body text-body-sm text-on-surface-variant">
                  Mostrando los {leaderboard.length} primeros de {playerCount}{' '}
                  estudiantes.
                </p>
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
              {hardest && easiest ? (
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
              to={exit.exitLink.to}
              className={buttonStyles({
                size: 'lg',
                fullWidth: true,
                className:
                  'gap-2 md:w-auto md:px-10',
              })}
            >
              <Icon name={exit.exitLink.icon} className="text-[22px]" />
              {exit.exitLink.label}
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

      <HostFooter />
      <HostBottomNav active="historial" />
    </div>
  )
}
