import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Podium } from '../../components/game/Podium'
import { StudentGameLayout } from '../../components/layout/StudentGameLayout'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { getCurrentStudent, useLiveRoom } from '../../data/liveRoom'
import { getTotalPlayers, personalizeLeaderboard } from '../../data/liveStats'
import { mockFinalLeaderboard } from '../../data/mockData'
import { cn } from '../../lib/cn'

const RING_RADIUS = 40
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function StudentFinalPage() {
  const { pin = '' } = useParams()
  const navigate = useNavigate()
  const room = useLiveRoom(pin)
  const [player] = useState(getCurrentStudent)

  if (room.phase === 'waiting' || room.phase === 'closed') {
    return <Navigate to={`/estudiante/sala/${pin}/espera`} replace />
  }
  if (room.phase === 'question') {
    return <Navigate to={`/estudiante/sala/${pin}/pregunta`} replace />
  }
  if (room.phase === 'leaderboard') {
    return <Navigate to={`/estudiante/sala/${pin}/resultado`} replace />
  }

  // Mismo ranking que ve el docente; el estudiante ocupa el puesto de Sofía M.
  const leaderboard = personalizeLeaderboard(mockFinalLeaderboard, player)
  const you = leaderboard.find((item) => item.id === player.id)
  const questionCount = room.quiz.questions.length
  const playerCount = getTotalPlayers(room)

  function goHome() {
    sessionStorage.removeItem('mockStudentPlayer')
    sessionStorage.removeItem(`mockStudentResults:${pin}`)
    navigate('/')
  }

  return (
    <StudentGameLayout title="Podio final" player={player}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 md:gap-8">
        <section className="hidden items-end justify-between gap-6 md:flex">
          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 font-display text-label-sm text-on-primary-fixed uppercase">
              <Icon name="trophy" className="text-[16px]" />
              Podio final • {playerCount} jugadores
            </span>
            <h1 className="font-display text-display-lg text-on-surface">
              Clasificación final
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Cuestionario en vivo • {room.quiz.title}
            </p>
          </div>
          <Button
            size="md"
            onClick={goHome}
            className="min-h-12 gap-2 bg-primary px-8 shadow-[0_4px_0_0_#1b1b21] hover:bg-primary-container"
          >
            <Icon name="home" className="text-[20px]" />
            Volver al inicio
          </Button>
        </section>

        <section className="flex flex-col items-center gap-6 rounded-xl bg-surface-container-low p-4 md:bg-surface-container-lowest md:p-10 md:shadow-lg">
          <h1 className="inline-flex items-center gap-2 rounded-full bg-tertiary-fixed px-4 py-1.5 font-display text-label-md text-on-tertiary-fixed uppercase md:hidden">
            <Icon name="trophy" className="text-[16px]" />
            Podio final • {playerCount} jugadores
          </h1>
          <Podium
            players={leaderboard}
            questionCount={questionCount}
            highlightId={player.id}
          />
        </section>

        {you ? (
          <section
            role="status"
            className="flex items-center gap-4 rounded-xl bg-primary-container p-4 text-on-primary shadow-lg md:bg-primary md:px-8 md:py-6"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-black/20">
              <Icon name="celebration" className="text-[26px]" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="font-display text-label-sm text-on-primary-container uppercase md:text-primary-fixed">
                <span className="md:hidden">Tu posición</span>
                <span className="hidden md:inline">Resumen de tu partida</span>
              </span>
              <span className="truncate font-display text-title-lg md:text-headline-sm">
                <span className="hidden md:inline">{you.nickname} – </span>
                {you.rank}.º lugar
                <span className="hidden md:inline">
                  {' '}
                  • {you.score.toLocaleString('es')} pts ({you.accuracy}%
                  aciertos)
                </span>
              </span>
            </div>
            <span className="flex shrink-0 flex-col items-end md:hidden">
              <span className="font-display text-headline-sm tabular-nums">
                {you.score.toLocaleString('es')}
              </span>
              <span className="font-display text-label-sm text-on-primary-container">
                {you.accuracy}% aciertos
              </span>
            </span>
            <span className="hidden shrink-0 items-center gap-3 rounded-lg bg-black/20 px-4 py-2 md:flex">
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="h-10 w-10 -rotate-90"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="12"
                  className="stroke-white/20"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={
                    RING_CIRCUMFERENCE * (1 - you.accuracy / 100)
                  }
                  className="stroke-tertiary-fixed-dim"
                />
              </svg>
              <span className="flex flex-col font-display leading-tight">
                <span className="text-title-lg">{you.accuracy}%</span>
                <span className="text-label-sm text-primary-fixed">
                  Precisión
                </span>
              </span>
            </span>
          </section>
        ) : null}

        <section
          aria-labelledby="full-ranking-heading"
          className="flex flex-col gap-3 md:gap-0 md:overflow-hidden md:rounded-xl md:bg-surface-container-lowest md:shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 px-1 md:px-8 md:py-6">
            <h2
              id="full-ranking-heading"
              className="inline-flex items-center gap-2 font-display text-title-lg text-on-surface md:text-headline-sm"
            >
              <Icon
                name="leaderboard"
                className="hidden text-[24px] text-primary md:inline-block"
              />
              <span className="md:hidden">Clasificación completa</span>
              <span className="hidden md:inline">
                Tabla de posiciones completa
              </span>
            </h2>
            <span className="font-display text-label-sm text-on-surface-variant md:rounded-full md:bg-surface-container md:px-3 md:py-1">
              <span className="md:hidden">Puntos</span>
              <span className="hidden md:inline">
                {playerCount} participantes totales
              </span>
            </span>
          </div>

          <ol className="flex flex-col gap-2 md:hidden">
            {leaderboard.map((item) => {
              const isYou = item.id === player.id
              return (
                <li
                  key={item.id}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 shadow-sm',
                    isYou
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-label-lg',
                      item.rank === 1
                        ? 'bg-tertiary-fixed-dim text-on-tertiary-fixed'
                        : isYou
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high text-on-surface-variant',
                    )}
                  >
                    {item.rank}
                  </span>
                  <span className="flex min-w-0 flex-1 items-center gap-2 font-display text-title-lg">
                    <span className="truncate">{item.nickname}</span>
                    {isYou ? (
                      <span className="shrink-0 rounded-full bg-black/20 px-2 text-label-sm">
                        Tú
                      </span>
                    ) : null}
                  </span>
                  <span className="font-display text-title-lg tabular-nums">
                    {item.score.toLocaleString('es')}
                  </span>
                </li>
              )
            })}
          </ol>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low font-display text-label-md text-on-surface-variant">
                  <th scope="col" className="px-8 py-4">
                    Posición
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Estudiante
                  </th>
                  <th scope="col" className="px-4 py-4 text-center">
                    Aciertos
                  </th>
                  <th scope="col" className="px-4 py-4 text-center">
                    Racha
                  </th>
                  <th scope="col" className="px-8 py-4 text-right">
                    Puntuación
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((item, index) => {
                  const isYou = item.id === player.id
                  return (
                    <tr
                      key={item.id}
                      aria-current={isYou ? 'true' : undefined}
                      className={cn(
                        isYou
                          ? 'bg-primary-fixed'
                          : index % 2 === 1 && 'bg-surface-container-low/60',
                      )}
                    >
                      <td className="px-8 py-4">
                        <span
                          className={cn(
                            'grid h-8 w-8 place-items-center rounded-lg font-display text-label-lg',
                            isYou
                              ? 'bg-primary text-on-primary'
                              : item.rank === 1
                                ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                                : 'bg-surface-container text-on-surface-variant',
                          )}
                        >
                          {item.rank}
                        </span>
                      </td>
                      <th scope="row" className="px-4 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-2 font-display text-title-lg',
                            isYou ? 'text-primary' : 'text-on-surface',
                          )}
                        >
                          {item.nickname}
                          {isYou ? (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-label-sm text-on-primary">
                              Tu puesto
                            </span>
                          ) : null}
                        </span>
                      </th>
                      <td className="px-4 py-4 text-center font-body text-body-md text-on-surface-variant tabular-nums">
                        {item.accuracy}%
                      </td>
                      <td className="px-4 py-4 text-center font-body text-body-md text-on-surface-variant tabular-nums">
                        {item.streak}
                      </td>
                      <td className="px-8 py-4 text-right font-display text-title-lg text-on-surface tabular-nums">
                        {item.score.toLocaleString('es')} pts
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <Button
          size="lg"
          fullWidth
          onClick={goHome}
          className="gap-2 bg-primary shadow-[0_4px_0_0_#1b1b21] hover:bg-primary-container md:hidden"
        >
          <Icon name="home" className="text-[22px]" />
          Volver al inicio
        </Button>
      </div>
    </StudentGameLayout>
  )
}
