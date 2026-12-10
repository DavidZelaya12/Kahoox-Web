import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import { guestApi } from '../api/guest'
import { ApiError } from '../api/http'
import type {
  GuestQuestionOut,
  GuestSummaryOut,
  HostParticipantRow,
  LiveStateOut,
} from '../api/types'
import {
  clearGuestSession,
  getGuestSession,
  type GuestSession,
} from '../guest/session'
import { serverOffset } from './clock'
import { useGameSocket, type GameSocketMessage } from './gameSocket'
import {
  GuestGameContext,
  type GuestAnswer,
  type GuestReveal,
} from './guestGameContext'

const POLL_MS = 2000

const answersKey = (code: string) => `kahux.guestAnswers:${code}`

function loadAnswers(code: string): Record<number, GuestAnswer> {
  try {
    const raw = sessionStorage.getItem(answersKey(code))
    return raw ? (JSON.parse(raw) as Record<number, GuestAnswer>) : {}
  } catch {
    return {}
  }
}

/** Pantalla que corresponde a la fase actual de la partida. */
function expectedScreen(
  live: LiveStateOut | null,
  answered: boolean,
  cancelled: boolean,
) {
  if (!live) return null
  if (cancelled || live.phase === 'lobby') return 'espera'
  if (live.phase === 'finished') return 'clasificacion'
  if (live.phase === 'reveal') return 'resultado'
  return answered ? 'enviada' : 'pregunta'
}

export function GuestGameProvider() {
  const { pin = '' } = useParams()
  const [session] = useState(() => getGuestSession(pin))

  if (!session) {
    return <Navigate to="/estudiante/unirse" replace />
  }
  return <GuestGame code={pin} session={session} />
}

function GuestGame({ code, session }: { code: string; session: GuestSession }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [title, setTitle] = useState('')
  const [live, setLive] = useState<LiveStateOut | null>(null)
  const [question, setQuestion] = useState<GuestQuestionOut | null>(null)
  const [me, setMe] = useState<GuestSummaryOut | null>(null)
  const [leaderboard, setLeaderboard] = useState<HostParticipantRow[]>([])
  const [participantCount, setParticipantCount] = useState(0)
  const [reveal, setReveal] = useState<GuestReveal | null>(null)
  const [answers, setAnswers] = useState(() => loadAnswers(code))
  const [cancelled, setCancelled] = useState(false)
  const [offsetMs, setOffsetMs] = useState(0)
  const answersRef = useRef(answers)

  useEffect(() => {
    answersRef.current = answers
    try {
      sessionStorage.setItem(answersKey(code), JSON.stringify(answers))
    } catch {
      // Sin storage solo se pierde el detalle al recargar.
    }
  }, [answers, code])

  const token = session.token

  const loadSummary = useCallback(async () => {
    try {
      setMe(await guestApi.summary(code, token))
    } catch {
      // Se reintenta con el siguiente evento.
    }
  }, [code, token])

  const loadLeaderboard = useCallback(async () => {
    try {
      setLeaderboard((await guestApi.leaderboard(code, token)).items)
    } catch {
      // El marcador es opcional.
    }
  }, [code, token])

  // Tras recargar en plena revelación, recupera la correcta y el resultado.
  const loadAnswerResult = useCallback(
    async (questionId: number) => {
      try {
        const result = await guestApi.answerResult(code, token, questionId)
        if (result.correct_option_ids) {
          setReveal({ questionId, correctOptionIds: result.correct_option_ids })
        }
        setAnswers((current) =>
          current[questionId]?.result
            ? current
            : {
                ...current,
                [questionId]: {
                  optionId: current[questionId]?.optionId ?? -1,
                  elapsedMs: result.elapsed_ms,
                  result,
                },
              },
        )
      } catch {
        // 404: no respondió esa pregunta.
      }
    },
    [code, token],
  )

  const loadState = useCallback(async () => {
    try {
      const state = await guestApi.state(code, token)
      setLive(state)
      setOffsetMs(serverOffset(state.server_time))
      setParticipantCount(state.participant_count)
      if (state.status === 2 && state.current_index === null) setCancelled(true)
      return state
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 404)
      ) {
        clearGuestSession(code)
        navigate('/estudiante/unirse', { replace: true })
      }
      return null
    }
  }, [code, navigate, token])

  const onMessage = useCallback(
    ({ event, data }: GameSocketMessage) => {
      switch (event) {
        case 'snapshot': {
          const state = data as unknown as LiveStateOut & {
            game_title: string
            participant: GuestSummaryOut
            question?: GuestQuestionOut
          }
          setLive(state)
          setOffsetMs(serverOffset(state.server_time))
          setTitle(state.game_title)
          setMe(state.participant)
          setQuestion(state.question ?? null)
          if (state.phase === 'finished' && state.current_index === null) {
            setCancelled(true)
          }
          if (state.phase === 'reveal' && state.current_question_id !== null) {
            void loadAnswerResult(state.current_question_id)
            void loadLeaderboard()
          }
          if (state.phase === 'finished') void loadLeaderboard()
          return
        }
        case 'game_started':
        case 'question_closed': {
          const state = data.state as LiveStateOut
          setLive(state)
          setOffsetMs(serverOffset(state.server_time))
          return
        }
        case 'question_opened': {
          const state = data.state as LiveStateOut
          setLive(state)
          setOffsetMs(serverOffset(state.server_time))
          setQuestion(data.question as GuestQuestionOut)
          setReveal(null)
          return
        }
        case 'question_revealed': {
          const state = data.state as LiveStateOut
          setLive(state)
          setReveal({
            questionId: data.question_id as number,
            correctOptionIds: data.correct_option_ids as number[],
          })
          setLeaderboard(data.leaderboard as HostParticipantRow[])
          void loadSummary()
          return
        }
        case 'leaderboard_updated':
          setLeaderboard(data.leaderboard as HostParticipantRow[])
          return
        case 'participant_joined':
        case 'participant_left':
          setParticipantCount(data.participant_count as number)
          return
        case 'game_finished': {
          const state = data.state as LiveStateOut
          setLive(state)
          setCancelled(Boolean(data.cancelled_at))
          void loadSummary()
          void loadLeaderboard()
          return
        }
      }
    },
    [loadAnswerResult, loadLeaderboard, loadSummary],
  )

  const socket = useGameSocket('guest', code, token, onMessage)

  useEffect(() => {
    if (socket === 'unauthorized') {
      clearGuestSession(code)
      navigate('/estudiante/unirse', { replace: true })
    }
  }, [socket, code, navigate])

  // Carga inicial (número de jugadores y resumen) mientras conecta.
  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadState()
      void loadSummary()
    }, 0)
    return () => window.clearTimeout(id)
  }, [loadState, loadSummary])

  // Sin WebSocket: consulta el estado y la pregunta actual.
  const questionId = question?.id ?? null
  useEffect(() => {
    if (socket === 'open' || socket === 'unauthorized') return
    const id = window.setInterval(async () => {
      const state = await loadState()
      if (!state) return
      if (
        state.current_question_id !== null &&
        state.current_question_id !== questionId &&
        state.phase === 'question'
      ) {
        try {
          setQuestion(await guestApi.currentQuestion(code, token))
          setReveal(null)
        } catch {
          // La pregunta se cerró entre medias.
        }
      }
      if (state.phase === 'reveal' && state.current_question_id !== null) {
        void loadAnswerResult(state.current_question_id)
        void loadSummary()
      }
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [
    socket,
    loadState,
    loadAnswerResult,
    loadSummary,
    questionId,
    code,
    token,
  ])

  const submitAnswer = useCallback(
    async (optionId: number) => {
      if (!question) throw new Error('No hay pregunta abierta')
      const started = question.question_started_at
        ? Date.parse(question.question_started_at)
        : null
      const elapsedMs =
        started === null ? null : Math.max(0, Date.now() + offsetMs - started)
      setAnswers((current) => ({
        ...current,
        [question.id]: { optionId, elapsedMs, result: null },
      }))
      try {
        const result = await guestApi.answer(code, token, {
          question_id: question.id,
          option_ids: [optionId],
          elapsed_ms: elapsedMs ?? 0,
        })
        setAnswers((current) => ({
          ...current,
          [question.id]: { optionId, elapsedMs, result },
        }))
        return result
      } catch (error) {
        setAnswers((current) => {
          const next = { ...current }
          delete next[question.id]
          return next
        })
        throw error
      }
    },
    [code, offsetMs, question, token],
  )

  const leave = useCallback(async () => {
    try {
      await guestApi.leave(code, token)
    } finally {
      clearGuestSession(code)
      sessionStorage.removeItem(answersKey(code))
    }
  }, [code, token])

  const currentId = live?.current_question_id ?? null
  const answered = currentId !== null && Boolean(answers[currentId])
  const screen = expectedScreen(live, answered, cancelled)
  const segment = location.pathname.split('/').pop()

  useEffect(() => {
    if (screen && segment !== screen) {
      navigate(`/estudiante/sala/${code}/${screen}`, { replace: true })
    }
  }, [screen, segment, code, navigate])

  return (
    <GuestGameContext.Provider
      value={{
        code,
        session,
        title,
        live,
        question,
        me,
        leaderboard,
        participantCount,
        reveal,
        answers,
        cancelled,
        offsetMs,
        socket,
        submitAnswer,
        leave,
      }}
    >
      <Outlet />
    </GuestGameContext.Provider>
  )
}
