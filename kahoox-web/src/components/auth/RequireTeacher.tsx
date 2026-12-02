import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { hasTeacherSession } from '../../lib/teacherSession'

export type TeacherLoginState = { from?: string }

export function RequireTeacher() {
  const location = useLocation()

  if (!hasTeacherSession()) {
    const state: TeacherLoginState = {
      from: location.pathname + location.search,
    }
    return <Navigate to="/docente/login" replace state={state} />
  }

  return <Outlet />
}
