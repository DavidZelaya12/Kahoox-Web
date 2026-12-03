/** Colores de avatar del perfil del estudiante (texto legible encima). */
export const AVATAR_COLORS = [
  '#46178f',
  '#005cbc',
  '#ba1a1a',
  '#fabc2f',
  '#5395fd',
  '#2f2000',
] as const

/** El API no guarda el color: se deriva del id para que sea estable. */
export function avatarColorFor(id: number) {
  return AVATAR_COLORS[Math.abs(id) % AVATAR_COLORS.length]
}
