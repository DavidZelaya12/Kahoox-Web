import { Route, Routes } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { PlaceholderPage } from './pages/PlaceholderPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/docente/login"
        element={<PlaceholderPage title="Iniciar sesión docente" />}
      />
      <Route
        path="/docente/registro"
        element={<PlaceholderPage title="Crear cuenta docente" />}
      />
      <Route
        path="/estudiante/unirse"
        element={<PlaceholderPage title="Unirse a la sala" />}
      />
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
