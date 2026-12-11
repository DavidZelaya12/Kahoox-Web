import { useEffect, useState } from 'react'
import { Logo } from '../../components/brand/Logo'
import { AnswerTile } from '../../components/game/AnswerTile'
import { Confetti } from '../../components/game/Confetti'
import { GameArt } from '../../components/game/GameArt'
import { LeaderboardRow } from '../../components/game/LeaderboardRow'
import { PlayerAvatar } from '../../components/game/PlayerAvatar'
import { Podium } from '../../components/game/Podium'
import { TimerRing } from '../../components/game/TimerRing'
import { EditorStatus } from '../../components/quiz/EditorStatus'
import { Icon } from '../../components/ui/Icon'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import { getFilledOptions } from '../../data/quizStore'
import { toLivePlayer, toResultPlayer } from '../../lib/api/gameMapping'
import type { HostGameStateOut } from '../../lib/api/types'
import { toQuestion } from '../../lib/api/quizMapping'
import { cn } from '../../lib/cn'
import { formatNumber } from '../../lib/format'
import { secondsUntil, useNow } from '../../lib/live/clock'
import { useHostGame } from '../../lib/live/hostGameContext'

const formatPin = (pin: string) => `${pin.slice(0, 3)} ${pin.slice(3)}`
const joinUrl = () => `${window.location.host}/estudiante/unirse`

/**
 * Pantalla para proyectar en clase: sigue la partida en vivo sin controles.
 * El docente la abre en otra ventana y sigue manejando la sala desde la suya.
 */
export function TeacherProjectorPage() {
  const { code: pin, game, notFound, cancelled, offsetMs } = useHostGame()
  const now = useNow(game?.phase === 'question')

  useEffect(() => {
    const previous = document.title
    document.title = `Sala ${formatPin(pin)} · kahux`
    return () => {
      document.title = previous
    }
  }, [pin])

  if (notFound) {
    return (
      <EditorStatus
        kind="not-found"
        title="No encontramos esta sala"
        description="Puede que el código no sea correcto o que la sala se haya eliminado."
        backTo="/docente"
        backLabel="Volver a mis cuestionarios"
      />
    )
  }
  if (!game) return <EditorStatus kind="loading" label="Cargando sala…" />

  return (
    <div className="flex min-h-svh flex-col bg-surface text-on-surface">
      <ProjectorBar pin={pin} game={game} />
      <main className="flex flex-1 flex-col px-4 pb-6 md:px-10 md:pb-10">
        {cancelled ? (
          <Message
            icon="door_front"
            title="La sala se cerró"
            text="Gracias por participar."
          />
        ) : game.phase === 'lobby' ? (
          <Lobby pin={pin} game={game} />
        ) : game.phase === 'finished' ? (
          <Finished game={game} />
        ) : game.current_question ? (
          <QuestionView
            game={game}
            secondsLeft={secondsUntil(game.deadline, offsetMs, now)}
          />
        ) : (
          <Message
            icon="progress_activity"
            title="Preparando la pregunta…"
            text=""
          />
        )}
      </main>
    </div>
  )
}

function ProjectorBar({ pin, game }: { pin: string; game: HostGameStateOut }) {
  const [fullscreen, setFullscreen] = useState(
    () => typeof document !== 'undefined' && !!document.fullscreenElement,
  )

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // El navegador puede negarlo; la pantalla sigue funcionando igual.
    }
  }

  const live = game.phase !== 'lobby' && game.phase !== 'finished'

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-10 md:py-6">
      <div className="flex min-w-0 items-center gap-4">
        <Logo size="md" />
        <span className="hidden truncate font-display text-title-lg text-on-surface-variant md:inline">
          {game.question_set_title}
        </span>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        {live ? (
          <span className="rounded-full bg-surface-container-high px-4 py-2 font-display text-label-lg">
            Pregunta {(game.current_index ?? 0) + 1} de {game.question_count}
          </span>
        ) : null}
        <span className="rounded-full bg-primary px-4 py-2 font-display text-label-lg text-on-primary tabular-nums">
          {joinUrl()} · {formatPin(pin)}
        </span>
        <ThemeToggle />
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          aria-label={
            fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'
          }
          className="grid h-11 w-11 place-items-center rounded-full text-on-surface-variant hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-ink-primary"
        >
          <Icon
            name={fullscreen ? 'fullscreen_exit' : 'fullscreen'}
            className="text-[26px]"
          />
        </button>
      </div>
    </header>
  )
}

function Lobby({ pin, game }: { pin: string; game: HostGameStateOut }) {
  const players = game.leaderboard

  return (
    <div className="flex flex-1 flex-col gap-8">
      <section className="flex flex-col items-center gap-4 rounded-xl bg-primary-container px-6 py-10 text-center text-on-primary md:py-14">
        <p className="font-display text-title-lg text-on-primary-muted md:text-headline-sm">
          Entra en <strong className="text-on-primary">{joinUrl()}</strong> e
          introduce el código
        </p>
        <p
          aria-label={`Código de sala ${pin.split('').join(' ')}`}
          className="font-display text-[clamp(4rem,14vw,10rem)] leading-none font-extrabold tracking-wider text-tertiary-fixed tabular-nums"
        >
          {formatPin(pin)}
        </p>
      </section>

      <section className="flex flex-1 flex-col gap-4">
        <p
          aria-live="polite"
          className="flex items-center gap-2 font-display text-headline-sm"
        >
          <Icon name="group" className="text-[28px] text-ink-primary" />
          {players.length} {players.length === 1 ? 'estudiante' : 'estudiantes'}
        </p>
        {players.length ? (
          <ul className="flex flex-wrap gap-3">
            {players.map((player) => (
              <li
                key={player.id}
                className="flex items-center gap-3 rounded-full bg-surface-container-lowest py-2 pr-5 pl-2 shadow-sm"
              >
                <PlayerAvatar
                  initials={player.nickname.charAt(0).toUpperCase()}
                  color={player.avatar_color}
                  variant="solid"
                  className="h-11 w-11 text-title-lg"
                />
                <span className="font-display text-title-lg">
                  {player.nickname}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-auto flex items-center gap-3 font-display text-headline-sm text-on-surface-variant">
            <GameArt name="timer-clock" className="h-10 w-10" />
            Esperando a que entren estudiantes…
          </p>
        )}
      </section>
    </div>
  )
}

function QuestionView({
  game,
  secondsLeft,
}: {
  game: HostGameStateOut
  secondsLeft: number
}) {
  const question = toQuestion(game.current_question!, 0)
  const options = getFilledOptions(question)
  const closed = game.phase !== 'question'
  const counts = new Map(
    game.option_counts.map((option) => [
      String(option.option_id),
      option.count,
    ]),
  )
  const total = Math.max(game.participant_count, game.answered_count)
  const top = game.leaderboard.slice(0, 5).map(toLivePlayer)

  return (
    <div className="flex flex-1 flex-col gap-6 md:gap-8">
      <section className="flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest px-6 py-8 text-center shadow-sm md:px-12">
        <p className="font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-tight">
          {question.prompt}
        </p>
        {question.imageUrl ? (
          <img
            src={question.imageUrl}
            alt=""
            className="max-h-[32vh] rounded-lg object-contain"
          />
        ) : null}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4">
        {closed ? (
          <span className="flex items-center gap-2 rounded-full bg-success-container px-5 py-3 font-display text-title-lg text-on-success-container">
            <Icon name="check_circle" filled className="text-[26px]" />
            Respuesta correcta:{' '}
            {options.find((option) => option.isCorrect)?.text}
          </span>
        ) : (
          <TimerRing
            secondsLeft={secondsLeft}
            totalSeconds={question.timeLimitSeconds}
          />
        )}
        <div className="flex flex-col items-end gap-1">
          <span
            aria-live="polite"
            className="flex items-center gap-2 font-display text-headline-sm tabular-nums"
          >
            <Icon name="group" className="text-[28px] text-ink-primary" />
            {game.answered_count} / {total} respuestas
          </span>
          <span className="flex items-center gap-1.5 font-display text-label-lg text-on-surface-variant">
            <GameArt name="points-bolt" className="h-5 w-5" />
            Hasta {formatNumber(game.base_points ?? 1000)} pts · más rápido, más
            puntos
          </span>
        </div>
      </section>

      <div
        className={cn(
          'grid flex-1 gap-6',
          closed && top.length ? 'lg:grid-cols-[1fr_24rem]' : '',
        )}
      >
        <section
          aria-label="Respuestas"
          className="grid content-start gap-4 md:grid-cols-2 md:gap-6"
        >
          {options.map((option) => (
            <AnswerTile
              key={option.id}
              option={option}
              size="lg"
              showCorrect={closed}
              dimmed={closed && !option.isCorrect}
              trailing={
                closed ? (
                  <span className="grid h-12 min-w-12 place-items-center rounded-full bg-black/15 px-3 font-display text-headline-sm tabular-nums">
                    {counts.get(option.id) ?? 0}
                  </span>
                ) : undefined
              }
            />
          ))}
        </section>

        {closed && top.length ? (
          <section
            aria-label="Clasificación"
            className="flex flex-col gap-3 rounded-xl bg-surface-container-low p-4"
          >
            <h2 className="flex items-center gap-2 font-display text-title-lg">
              <GameArt name="trophy" className="h-7 w-7" />
              Clasificación
            </h2>
            <ol className="flex flex-col gap-2">
              {top.map((player) => (
                <LeaderboardRow
                  key={player.id}
                  player={player}
                  showDelta
                  compact
                />
              ))}
            </ol>
          </section>
        ) : null}
      </div>
    </div>
  )
}

function Finished({ game }: { game: HostGameStateOut }) {
  const [burst] = useState(1)
  const players = game.leaderboard.map((row) =>
    toResultPlayer(row, game.question_count),
  )

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <Confetti burst={burst} />
      <div className="flex flex-col items-center gap-2">
        <GameArt name="trophy" className="h-16 w-16" />
        <h1 className="font-display text-display-lg-mobile md:text-display-lg">
          ¡Podio final!
        </h1>
        <p className="font-display text-title-lg text-on-surface-variant">
          {game.question_set_title}
        </p>
      </div>
      {players.length ? (
        <div className="w-full max-w-4xl">
          <Podium players={players} questionCount={game.question_count} />
        </div>
      ) : (
        <p className="font-display text-title-lg text-on-surface-variant">
          Nadie respondió en esta partida.
        </p>
      )}
    </div>
  )
}

function Message({
  icon,
  title,
  text,
}: {
  icon: string
  title: string
  text: string
}) {
  return (
    <div className="m-auto flex max-w-xl flex-col items-center gap-3 text-center">
      <Icon
        name={icon}
        className={cn(
          'text-[56px] text-ink-primary',
          icon === 'progress_activity' &&
            'animate-spin motion-reduce:animate-none',
        )}
      />
      <h1 className="font-display text-headline-lg">{title}</h1>
      {text ? (
        <p className="font-body text-title-lg text-on-surface-variant">
          {text}
        </p>
      ) : null}
    </div>
  )
}
