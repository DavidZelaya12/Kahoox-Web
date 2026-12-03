/** Traduce los mensajes de los validadores de contraseña de Django. */
const translations: [RegExp, string][] = [
  [/too short/i, 'La contraseña es demasiado corta (mínimo 8 caracteres).'],
  [/too common/i, 'La contraseña es demasiado común.'],
  [/entirely numeric/i, 'La contraseña no puede ser solo números.'],
  [/too similar/i, 'La contraseña se parece demasiado a tu usuario o nombre.'],
]

export function translatePasswordError(message: string): string {
  const parts = message
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map(
      (part) =>
        translations.find(([pattern]) => pattern.test(part))?.[1] ??
        'La contraseña no es válida.',
    )
  return [...new Set(parts)].join(' ') || 'La contraseña no es válida.'
}
