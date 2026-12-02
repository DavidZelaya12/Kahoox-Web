export const TEACHER_SESSION_KEY = 'mockTeacher'

export function hasTeacherSession() {
  return sessionStorage.getItem(TEACHER_SESSION_KEY) !== null
}
