import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { useAuth } from '../../lib/auth/useAuth'

export type TeacherLoginState = { from?: string }

export function RequireTeacher() {
  const location = useLocation()
  const { user, isLoading } = useAuth()

  if (isLoading) {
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

  if (!user) {
    const state: TeacherLoginState = {
      from: location.pathname + location.search,
    }
    return <Navigate to="/docente/login" replace state={state} />
  }

  return <Outlet />
}
