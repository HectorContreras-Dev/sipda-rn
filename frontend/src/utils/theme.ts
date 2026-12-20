export type Theme = 'light' | 'dark' | 'system'

// Clave donde se guarda el tema en el navegador
const THEME_KEY = 'sipda-theme'

// Consulta al sistema: ¿está en modo oscuro?
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

// Tema elegido. Por defecto 'system' (automático)
export function getTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

// Pone o quita la clase "dark" en <html>
export function applyTheme(theme: Theme) {
  const isDark = theme === 'dark' || (theme === 'system' && darkQuery.matches)
  document.documentElement.classList.toggle('dark', isDark)
}

// Guarda la elección del usuario y la aplica
export function setTheme(theme: Theme) {
  if (theme === 'system') localStorage.removeItem(THEME_KEY)
  else localStorage.setItem(THEME_KEY, theme)
  applyTheme(theme)
}

// Se llama una vez al iniciar la app
export function initTheme() {
  applyTheme(getTheme())
  // En automático, si el sistema cambia de claro a oscuro (o al revés), la página lo sigue
  darkQuery.addEventListener('change', () => {
    if (getTheme() === 'system') applyTheme('system')
  })
}