import type { AnswerColor } from '../../data/types'

type AnswerStyle = {
  label: string
  tile: string
  shadow: string
  soft: string
  text: string
}

export const answerStyles: Record<AnswerColor, AnswerStyle> = {
  red: {
    label: 'Rojo',
    tile: 'bg-answer-red text-white',
    shadow: 'shadow-[0_4px_0_0_var(--color-answer-red-shade)]',
    soft: 'bg-answer-red/10',
    text: 'text-answer-red',
  },
  blue: {
    label: 'Azul',
    tile: 'bg-answer-blue text-white',
    shadow: 'shadow-[0_4px_0_0_var(--color-answer-blue-shade)]',
    soft: 'bg-answer-blue/10',
    text: 'text-answer-blue',
  },
  amber: {
    label: 'Ámbar',
    tile: 'bg-answer-amber text-on-tertiary-fixed',
    shadow: 'shadow-[0_4px_0_0_var(--color-answer-amber-shade)]',
    soft: 'bg-answer-amber/15',
    text: 'text-answer-amber-shade',
  },
  green: {
    label: 'Verde',
    tile: 'bg-answer-green text-white',
    shadow: 'shadow-[0_4px_0_0_var(--color-answer-green-shade)]',
    soft: 'bg-answer-green/10',
    text: 'text-answer-green',
  },
}
