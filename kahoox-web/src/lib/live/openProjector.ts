/** Abre (o trae al frente) la pantalla para proyectar de la sala. */
export function openProjector(pin: string) {
  const projector = window.open(
    `/docente/salas/${pin}/proyector`,
    `kahux-proyector-${pin}`,
  )
  projector?.focus()
}
