import { ApiError } from './http'

/** Mensaje en español para los errores al editar cuestionarios. */
export function describeQuestionSetError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'No pudimos conectar con el servidor. Inténtalo de nuevo.'
  }
  if (error.status === 401) {
    return 'Tu sesión expiró. Vuelve a iniciar sesión.'
  }
  if (error.status === 409 && /started games/i.test(error.message)) {
    return 'Este cuestionario ya se jugó: no puedes cambiar sus preguntas.'
  }
  if (error.status === 409 && /already has answers/i.test(error.message)) {
    return 'Esta pregunta ya tiene respuestas de una partida: no se puede eliminar.'
  }
  if (error.status === 413) {
    return 'La imagen supera los 5 MB.'
  }
  if (error.status === 415) {
    return 'Usa una imagen PNG, JPG, GIF o WEBP.'
  }
  if (error.status === 404) {
    return 'Este elemento ya no existe. Recarga la página.'
  }
  return 'No se pudo guardar el cambio. Inténtalo de nuevo.'
}
