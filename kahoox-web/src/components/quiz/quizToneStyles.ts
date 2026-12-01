import type { QuizCoverTone } from '../../data/types'

type QuizToneStyle = {
  icon: string
  tile: string
  cover: string
  accentText: string
  dot: string
}

export const quizToneStyles: Record<QuizCoverTone, QuizToneStyle> = {
  biology: {
    icon: 'biotech',
    tile: 'bg-primary-fixed text-on-primary-fixed',
    cover: 'from-primary-fixed to-primary-fixed-dim text-primary-container',
    accentText: 'text-primary',
    dot: 'bg-primary',
  },
  history: {
    icon: 'public',
    tile: 'bg-secondary-fixed text-on-secondary-fixed',
    cover: 'from-secondary-fixed to-secondary-fixed-dim text-secondary',
    accentText: 'text-secondary',
    dot: 'bg-secondary',
  },
  math: {
    icon: 'calculate',
    tile: 'bg-tertiary-fixed text-on-tertiary-fixed',
    cover:
      'from-tertiary-fixed to-tertiary-fixed-dim text-on-tertiary-fixed-variant',
    accentText: 'text-on-tertiary-fixed-variant',
    dot: 'bg-on-tertiary-container',
  },
  literature: {
    icon: 'menu_book',
    tile: 'bg-primary-fixed text-on-primary-fixed',
    cover:
      'from-primary-fixed-dim to-inverse-primary text-on-primary-fixed-variant',
    accentText: 'text-primary',
    dot: 'bg-primary',
  },
  general: {
    icon: 'quiz',
    tile: 'bg-surface-container-high text-on-surface',
    cover: 'from-surface-container to-surface-container-highest text-primary',
    accentText: 'text-primary',
    dot: 'bg-outline',
  },
}
