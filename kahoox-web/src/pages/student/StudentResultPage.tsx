import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Confetti } from '../../components/game/Confetti'
import { DemoControls } from '../../components/game/DemoControls'
import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import { Icon } from '../../components/ui/Icon'
import {
  getCurrentStudent,
  getSecondsLeft,
  startQuestion,
  updateLiveRoom,
  useLiveRoom,
  useNow,
} from '../../data/liveRoom'
import {
  getRoundLeaderboard,
  getTotalPlayers,
  rankWithStudent,
} from '../../data/liveStats'
import {
  computeStudentResult,
  getStreak,
  readStudentResults,
  saveStudentResult,
  STREAK_BONUS,
} from '../../data/studentResults'
import { cn } from '../../lib/cn'
import { formatNumber } from '../../lib/format'
import { GameArt } from '../../components/game/GameArt'
import type { GameArtName } from '../../components/game/gameArtSources'

const heroStyles: Record<
  'correct' | 'incorrect' | 'timeout',
  {
    container: string
    art: GameArtName
    iconBox: string
    title: string
    subtitle: string
  }
> = {
  correct: {
    container: 'bg-success text-on-success',
    art: 'answer-correct',
    iconBox: 'bg-white',
    title: '¡Correcto!',
    subtitle: 'Respuesta rápida y precisa',
  },
  incorrect: {
    container: 'bg-error text-on-error',
    art: 'answer-wrong',
    iconBox: 'bg-white',
    title: 'Incorrecto',
    subtitle: 'La próxima será. ¡Sigue intentándolo!',
  },
  timeout: {
    container: 'bg-inverse-surface text-inverse-on-surface',
    art: 'timer-clock',
    iconBox: 'bg-tertiary-fixed',
    title: 'Se acabó el tiempo',
    subtitle: 'No enviaste respuesta en esta pregunta',
  },
}

function formatOrdinal(rank: number) {
  return `${rank}.º`
}

export function StudentResultPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const now = useNow(500)
  const [player] = useState(getCurrentStudent)
  const [shownIndex] = useState(room.questionIndex)
  const [history] = useState(() => readStudentResults(pin))
  const [result] = useState(() =>
    computeStudentResult(room, player.id, room.questionIndex, history),
  )
  const [burst, setBurst] = useState(0)

  const questionStillOpen =
    room.phase === 'question' &&
    room.questionIndex === shownIndex &&
    !room.questionClosed &&
    getSecondsLeft(room, now) > 0
  const advanced =
    room.phase === 'question' && room.questionIndex !== shownIndex

  useEffect(() => {
    saveStudentResult(pin, result)
  }, [pin, result])

  useEffect(() => {
    if (advanced) {
      navigate(`/estudiante/sala/${pin}/pregunta`, { replace: true })
    }
  }, [advanced, navigate, pin])

  if (room.phase === 'waiting' || room.phase === 'closed') {
    return <Navigate to={`/estudiante/sala/${pin}/espera`} replace />
  }
  if (room.phase === 'finished') {
    return <Navigate to={`/estudiante/sala/${pin}/clasificacion`} replace />
  }
  if (questionStillOpen) {
    return <Navigate to={`/estudiante/sala/${pin}/pregunta`} replace />
  }

  const total = room.quiz.questions.length
  const isLast = shownIndex + 1 >= total
  const hero = heroStyles[result.status]
  const allResults = [
    ...history.filter((item) => item.questionIndex !== result.questionIndex),
    result,
  ]
  const streak = getStreak(allResults)
  const totalPoints = allResults.reduce((sum, item) => sum + item.points, 0)
  const leaderboard = rankWithStudent(
    getRoundLeaderboard(room, shownIndex + 1),
    player,
    totalPoints,
  )
  const you = leaderboard.find((item) => item.id === player.id)
  const leader = leaderboard[0]
  const top3 = leaderboard.slice(0, 3)
  const gap =
    you && leader && you.id !== leader.id ? leader.score - you.score : 0
  const streakBonus =
    result.status === 'correct' ? Math.max(streak - 1, 0) * STREAK_BONUS : 0

  function simulateNext() {
    if (isLast) {
      updateLiveRoom(pin, (current) => ({ ...current, phase: 'finished' }))
      return
    }
    startQuestion(pin, shownIndex + 1)
  }

  return (
    <StudentGameLayout title="Resultado de pregunta" player={player}>
      <Confetti burst={burst} />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 md:gap-8">
        <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-primary-fixed px-4 py-1.5 font-display text-label-md text-on-primary-fixed uppercase">
              {room.quiz.title}
            </span>
            <span className="font-display text-label-lg text-on-surface-variant">
              PIN: {pin.slice(0, 3)} {pin.slice(3)}
            </span>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-container px-4 py-1.5 font-display text-label-md text-on-surface">
            <span className="h-2 w-2 rounded-full bg-primary" />
            En vivo · {getTotalPlayers(room)} estudiantes
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 md:gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 md:gap-8 lg:col-span-7">
            <section
              role="status"
              className={cn(
                'relative flex flex-col items-center gap-5 overflow-hidden rounded-xl px-6 py-8 text-center shadow-lg md:items-stretch md:gap-8 md:p-10 md:text-left',
                hero.container,
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 hidden h-72 w-72 rounded-full bg-black/10 md:block"
              />
              <div className="relative flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-6">
                <span
                  className={cn(
                    'grid h-24 w-24 shrink-0 place-items-center rounded-full md:h-16 md:w-16 md:rounded-xl',
                    hero.iconBox,
                  )}
                >
                  <GameArt
                    name={hero.art}
                    className="h-16 w-16 md:h-11 md:w-11"
                  />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="hidden font-display text-label-md uppercase opacity-80 md:block">
                    Resultado de la pregunta
                  </span>
                  <h1 className="font-display text-display-lg-mobile md:text-headline-lg">
                    {hero.title}
                    <span className="hidden md:inline">
                      {result.status === 'correct' ? ` ${hero.subtitle}` : ''}
                    </span>
                  </h1>
                  <p
                    className={cn(
                      'font-body text-body-lg opacity-90',
                      result.status === 'correct' && 'md:hidden',
                    )}
                  >
                    {hero.subtitle}
                  </p>
                </div>
              </div>

              <div className="relative grid w-full grid-cols-1 gap-3 rounded-xl bg-white/15 p-4 sm:grid-cols-2 md:gap-6 md:bg-transparent md:p-0">
                <div className="flex flex-col items-center gap-1 sm:items-start md:rounded-xl md:bg-black/20 md:p-7">
                  <span className="inline-flex items-center gap-2 font-display text-label-md uppercase opacity-80">
                    <GameArt name="points-bolt" className="h-6 w-6" />
                    Puntos obtenidos
                  </span>
                  <span className="font-display text-display-lg-mobile font-extrabold tabular-nums md:text-display-lg md:text-tertiary-fixed">
                    +{formatNumber(result.points)}
                    <span className="text-headline-sm"> pts</span>
                  </span>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-full bg-tertiary-fixed px-4 py-3 text-on-tertiary-fixed sm:self-center md:flex-col md:items-start md:rounded-xl md:bg-surface-container-lowest md:p-7 md:text-ink-primary">
                  <span className="hidden font-display text-label-md text-on-surface-variant uppercase md:block">
                    Tu posición
                  </span>
                  <span className="inline-flex items-center gap-2 font-display text-label-lg md:text-display-lg-mobile">
                    <GameArt name="trophy" className="h-6 w-6 md:hidden" />
                    <span className="md:hidden">Tu posición: </span>
                    {formatOrdinal(you?.rank ?? 2)} lugar
                  </span>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-3 md:gap-6">
              <section className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-7">
                <span className="inline-flex items-center gap-2 font-display text-label-sm text-on-surface-variant uppercase">
                  <GameArt name="streak-flame" className="h-6 w-6" />
                  Racha actual
                </span>
                <span className="font-display text-headline-sm text-on-surface md:text-headline-md">
                  {streak} {streak === 1 ? 'seguida' : 'seguidas'}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {streakBonus > 0
                    ? `+${streakBonus} pts extra`
                    : 'Acierta para sumar bonus'}
                </span>
              </section>
              <section className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-7">
                <span className="inline-flex items-center gap-2 font-display text-label-sm text-on-surface-variant uppercase">
                  <Icon
                    name="bolt"
                    className="text-[20px] text-ink-secondary"
                  />
                  Tu tiempo
                </span>
                <span className="font-display text-headline-sm text-on-surface tabular-nums md:text-headline-md">
                  {result.seconds === null
                    ? '—'
                    : `${result.seconds.toFixed(1).replace('.', ',')} seg`}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {result.seconds !== null && result.seconds < 5
                    ? 'Top 10 % de la clase'
                    : 'Sigue practicando'}
                </span>
              </section>
            </div>
          </div>

          <section
            aria-labelledby="scoreboard-heading"
            className="flex flex-col gap-4 rounded-xl bg-surface-container-low p-4 md:gap-6 md:bg-surface-container-lowest md:p-10 md:shadow-lg lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="hidden font-display text-label-sm text-ink-primary uppercase md:block">
                  Clasificación general
                </span>
                <h2
                  id="scoreboard-heading"
                  className="font-display text-label-lg text-on-surface md:text-headline-md"
                >
                  Marcador en vivo
                </h2>
              </div>
              <span className="shrink-0 rounded-full bg-primary-fixed px-3 py-1 font-display text-label-md text-on-primary-fixed md:rounded-lg md:bg-surface-container">
                Pregunta {shownIndex + 1} de {total}
              </span>
            </div>
            <ol className="flex flex-col gap-2 md:gap-4">
              {top3.map((item) => {
                const isYou = item.id === player.id
                return (
                  <li
                    key={item.id}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 md:rounded-xl md:px-5 md:py-4',
                      isYou
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-lowest text-on-surface md:bg-surface-container-low',
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-label-md md:h-11 md:w-11 md:rounded-lg',
                        isYou || item.rank === 1
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-surface-container-high text-on-surface',
                      )}
                    >
                      {formatOrdinal(item.rank)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-2 font-display text-label-lg md:text-title-lg">
                        <span className="truncate">
                          {isYou ? 'Tú' : item.nickname}
                        </span>
                        {isYou && result.points > 0 ? (
                          <span className="rounded-full bg-primary-fixed px-2 text-label-sm text-on-primary-fixed">
                            +{result.points}
                          </span>
                        ) : null}
                      </span>
                      <span className="hidden font-body text-body-sm opacity-80 md:block">
                        Racha de {isYou ? streak : item.streak}
                        {isYou && gap > 0
                          ? ` · ¡A ${formatNumber(gap)} pts del 1.º!`
                          : ''}
                      </span>
                    </span>
                    <span className="font-display text-label-lg tabular-nums md:text-headline-sm">
                      {formatNumber(item.score)}
                      <span className="text-label-md"> pts</span>
                    </span>
                  </li>
                )
              })}
            </ol>

            <div className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 md:bg-secondary-fixed md:px-6 md:py-5">
              <Icon
                name="progress_activity"
                className="text-[22px] text-ink-primary motion-safe:animate-spin md:text-on-secondary-fixed"
              />
              <span className="min-w-0 flex-1 font-display text-label-md text-on-surface md:text-title-lg md:text-on-secondary-fixed">
                Esperando a la siguiente pregunta…
              </span>
              {result.status === 'correct' ? (
                <button
                  type="button"
                  onClick={() => setBurst((value) => value + 1)}
                  className="shrink-0 rounded-lg bg-surface-container px-4 py-2 font-display text-label-md text-ink-primary transition-colors hover:bg-surface-container-high md:bg-surface-container-lowest"
                >
                  ¡Celebrar!
                </button>
              ) : (
                <span className="hidden font-display text-label-sm text-on-secondary-fixed uppercase md:inline">
                  Prepárate
                </span>
              )}
            </div>
          </section>
        </div>

        <DemoControls
          description="El docente avanza la partida desde su pestaña. También puedes simularlo aquí."
          actionLabel={isLast ? 'Simular final' : 'Simular siguiente pregunta'}
          onAction={simulateNext}
        />
      </div>
    </StudentGameLayout>
  )
}
