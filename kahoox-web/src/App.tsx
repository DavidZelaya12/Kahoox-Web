import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { RequireTeacher } from './components/auth/RequireTeacher'
import { Icon } from './components/ui/Icon'
import { LandingPage } from './pages/LandingPage'
import { PlaceholderPage } from './pages/PlaceholderPage'

const BlitzBuilderPage = lazy(() =>
  import('./pages/blitz/BlitzBuilderPage').then((module) => ({
    default: module.BlitzBuilderPage,
  })),
)
const ErrorStatesPage = lazy(() =>
  import('./pages/dev/ErrorStatesPage').then((module) => ({
    default: module.ErrorStatesPage,
  })),
)
const StudentFinalPage = lazy(() =>
  import('./pages/student/StudentFinalPage').then((module) => ({
    default: module.StudentFinalPage,
  })),
)
const StudentJoinPage = lazy(() =>
  import('./pages/student/StudentJoinPage').then((module) => ({
    default: module.StudentJoinPage,
  })),
)
const StudentProfilePage = lazy(() =>
  import('./pages/student/StudentProfilePage').then((module) => ({
    default: module.StudentProfilePage,
  })),
)
const StudentQuestionPage = lazy(() =>
  import('./pages/student/StudentQuestionPage').then((module) => ({
    default: module.StudentQuestionPage,
  })),
)
const StudentResultPage = lazy(() =>
  import('./pages/student/StudentResultPage').then((module) => ({
    default: module.StudentResultPage,
  })),
)
const StudentSubmittedPage = lazy(() =>
  import('./pages/student/StudentSubmittedPage').then((module) => ({
    default: module.StudentSubmittedPage,
  })),
)
const StudentWaitingPage = lazy(() =>
  import('./pages/student/StudentWaitingPage').then((module) => ({
    default: module.StudentWaitingPage,
  })),
)
const QuestionEditorRoute = lazy(() =>
  import('./pages/teacher/QuestionEditorPage').then((module) => ({
    default: module.QuestionEditorRoute,
  })),
)
const NewQuizRedirect = lazy(() =>
  import('./pages/teacher/QuizEditorPage').then((module) => ({
    default: module.NewQuizRedirect,
  })),
)
const QuizEditorRoute = lazy(() =>
  import('./pages/teacher/QuizEditorPage').then((module) => ({
    default: module.QuizEditorRoute,
  })),
)
const TeacherAccountPage = lazy(() =>
  import('./pages/teacher/TeacherAccountPage').then((module) => ({
    default: module.TeacherAccountPage,
  })),
)
const TeacherHistoryPage = lazy(() =>
  import('./pages/teacher/TeacherHistoryPage').then((module) => ({
    default: module.TeacherHistoryPage,
  })),
)
const TeacherLeaderboardPage = lazy(() =>
  import('./pages/teacher/TeacherLeaderboardPage').then((module) => ({
    default: module.TeacherLeaderboardPage,
  })),
)
const TeacherLivePage = lazy(() =>
  import('./pages/teacher/TeacherLivePage').then((module) => ({
    default: module.TeacherLivePage,
  })),
)
const TeacherResultsPage = lazy(() =>
  import('./pages/teacher/TeacherResultsPage').then((module) => ({
    default: module.TeacherResultsPage,
  })),
)
const TeacherLobbyPage = lazy(() =>
  import('./pages/teacher/TeacherLobbyPage').then((module) => ({
    default: module.TeacherLobbyPage,
  })),
)
const TeacherDashboardPage = lazy(() =>
  import('./pages/teacher/TeacherDashboardPage').then((module) => ({
    default: module.TeacherDashboardPage,
  })),
)
const TeacherLoginPage = lazy(() =>
  import('./pages/teacher/TeacherLoginPage').then((module) => ({
    default: module.TeacherLoginPage,
  })),
)
const TeacherSignupPage = lazy(() =>
  import('./pages/teacher/TeacherSignupPage').then((module) => ({
    default: module.TeacherSignupPage,
  })),
)

function RouteFallback() {
  return (
    <div
      role="status"
      className="grid min-h-svh place-items-center bg-surface text-ink-primary"
    >
      <Icon
        name="progress_activity"
        className="text-[40px] motion-safe:animate-spin"
      />
      <span className="sr-only">Cargando…</span>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/docente/login" element={<TeacherLoginPage />} />
        <Route element={<RequireTeacher />}>
          <Route path="/docente" element={<TeacherDashboardPage />} />
          <Route path="/docente/historial" element={<TeacherHistoryPage />} />
          <Route path="/docente/cuenta" element={<TeacherAccountPage />} />
          <Route
            path="/docente/cuestionarios/nuevo"
            element={<NewQuizRedirect />}
          />
          <Route
            path="/docente/cuestionarios/:quizId"
            element={<QuizEditorRoute />}
          />
          <Route
            path="/docente/cuestionarios/:quizId/preguntas/:questionId"
            element={<QuestionEditorRoute />}
          />
          <Route
            path="/docente/salas/:pin/espera"
            element={<TeacherLobbyPage />}
          />
          <Route
            path="/docente/salas/:pin/en-vivo"
            element={<TeacherLivePage />}
          />
          <Route
            path="/docente/salas/:pin/clasificacion"
            element={<TeacherLeaderboardPage />}
          />
          <Route
            path="/docente/salas/:pin/resultados"
            element={<TeacherResultsPage />}
          />
        </Route>
        <Route path="/docente/registro" element={<TeacherSignupPage />} />
        {/* Modo Blitz: mismas pantallas de anfitrión, sin sesión ni historial. */}
        <Route path="/blitz" element={<BlitzBuilderPage />} />
        <Route path="/blitz/salas/:pin/espera" element={<TeacherLobbyPage />} />
        <Route path="/blitz/salas/:pin/en-vivo" element={<TeacherLivePage />} />
        <Route
          path="/blitz/salas/:pin/clasificacion"
          element={<TeacherLeaderboardPage />}
        />
        <Route
          path="/blitz/salas/:pin/resultados"
          element={<TeacherResultsPage />}
        />
        <Route path="/estudiante/unirse" element={<StudentJoinPage />} />
        <Route
          path="/estudiante/sala/:pin/perfil"
          element={<StudentProfilePage />}
        />
        <Route
          path="/estudiante/sala/:pin/espera"
          element={<StudentWaitingPage />}
        />
        <Route
          path="/estudiante/sala/:pin/pregunta"
          element={<StudentQuestionPage />}
        />
        <Route
          path="/estudiante/sala/:pin/enviada"
          element={<StudentSubmittedPage />}
        />
        <Route
          path="/estudiante/sala/:pin/resultado"
          element={<StudentResultPage />}
        />
        <Route
          path="/estudiante/sala/:pin/clasificacion"
          element={<StudentFinalPage />}
        />
        {import.meta.env.DEV ? (
          <Route path="/dev/estados" element={<ErrorStatesPage />} />
        ) : null}
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Página no encontrada"
              description="La pantalla que buscas no existe o todavía no está disponible."
            />
          }
        />
      </Routes>
    </Suspense>
  )
}

export default App
