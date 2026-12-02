import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// Debe coincidir con el script inline de index.html, que aplica el tema
// antes del primer pintado para evitar el parpadeo.
const STORAGE_KEY = 'kahuxTheme'
const CHANGE_EVENT = 'kahux-theme-change'
const THEME_COLORS: Record<Theme, string> = {
  light: '#fbf8ff',
  dark: '#131118',
}

const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function getTheme(): Theme {
  return storedTheme() ?? (media().matches ? 'dark' : 'light')
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme])
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Sin almacenamiento el tema dura solo esta visita.
  }
  applyTheme(theme)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(callback: () => void) {
  const sync = () => {
    applyTheme(getTheme())
    callback()
  }
  const mql = media()
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', sync)
  mql.addEventListener('change', sync)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', sync)
    mql.removeEventListener('change', sync)
  }
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'light')
}
