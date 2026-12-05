// En español, `toLocaleString('es')` no agrupa los números de 4 cifras
// (9450 frente a 10.120). Forzamos el separador para que puntuaciones
// vecinas en una misma tabla se lean igual.
const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })

export function formatNumber(value: number) {
  return numberFormat.format(value)
}

/** "1 estudiante", "3 estudiantes". */
export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
