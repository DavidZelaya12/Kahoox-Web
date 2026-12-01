import { Route, Routes } from 'react-router-dom'
import { ErrorStatesPage } from './pages/dev/ErrorStatesPage'
import { LandingPage } from './pages/LandingPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { StudentFinalPage } from './pages/student/StudentFinalPage'
import { StudentJoinPage } from './pages/student/StudentJoinPage'
import { StudentProfilePage } from './pages/student/StudentProfilePage'
import { StudentQuestionPage } from './pages/student/StudentQuestionPage'
import { StudentResultPage } from './pages/student/StudentResultPage'
import { StudentSubmittedPage } from './pages/student/StudentSubmittedPage'
import { StudentWaitingPage } from './pages/student/StudentWaitingPage'
import { QuestionEditorRoute } from './pages/teacher/QuestionEditorPage'
import {
  NewQuizRedirect,
  QuizEditorRoute,
} from './pages/teacher/QuizEditorPage'
import { TeacherAccountPage } from './pages/teacher/TeacherAccountPage'
import { TeacherHistoryPage } from './pages/teacher/TeacherHistoryPage'
import { TeacherLeaderboardPage } from './pages/teacher/TeacherLeaderboardPage'
import { TeacherLivePage } from './pages/teacher/TeacherLivePage'
import { TeacherResultsPage } from './pages/teacher/TeacherResultsPage'
import { TeacherLobbyPage } from './pages/teacher/TeacherLobbyPage'
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage'
import { TeacherLoginPage } from './pages/teacher/TeacherLoginPage'
import { TeacherSignupPage } from './pages/teacher/TeacherSignupPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/docente/login" element={<TeacherLoginPage />} />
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
      <Route path="/docente/salas/:pin/espera" element={<TeacherLobbyPage />} />
      <Route path="/docente/salas/:pin/en-vivo" element={<TeacherLivePage />} />
      <Route
        path="/docente/salas/:pin/clasificacion"
        element={<TeacherLeaderboardPage />}
      />
      <Route
        path="/docente/salas/:pin/resultados"
        element={<TeacherResultsPage />}
      />
      <Route path="/docente/registro" element={<TeacherSignupPage />} />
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
  )
}

export default App
