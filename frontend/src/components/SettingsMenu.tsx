import { useEffect, useRef, useState } from 'react'
import { isVoiceEnabled, setVoiceEnabled, speak } from '../utils/speech'
import { getTheme, setTheme, type Theme } from '../utils/theme'

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Auto' },
]

// Botón de configuración de la barra superior. Al presionarlo despliega las opciones
function SettingsMenu() {
  const [isOpen, setIsOpen] = useState(false)
  // Se lee una vez de localStorage al crear el componente
  const [voiceOn, setVoiceOn] = useState(isVoiceEnabled)
    // Tema actual (se lee de localStorage al crear el componente)
  const [theme, setCurrentTheme] = useState(getTheme)

  function chooseTheme(value: Theme) {
    setCurrentTheme(value) // Para marcar el botón elegido
    setTheme(value) // Lo guarda y lo aplica a la página
  }
  const menuRef = useRef<HTMLDivElement>(null)

  // Cierra el menú al hacer clic fuera de él o al presionar Esc
  useEffect(() => {
    if (!isOpen) return

    function handleClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  function toggleVoice() {
    const next = !voiceOn
    setVoiceOn(next)
    setVoiceEnabled(next)
    // Al activarla, la prueba para que el usuario sepa cómo suena
    if (next) speak('Voz activada')
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Configuración"
        aria-expanded={isOpen}
        aria-controls="settings-menu"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-primary transition hover:bg-secondary/20 active:scale-90"
      >
        {/* El engrane gira al abrir y regresa al cerrar */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`h-6 w-6 transition-transform duration-500 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>

      {isOpen && (
        <div
          id="settings-menu"
          className="absolute right-0 top-full z-20 mt-2 w-64 animate-fade-in rounded-2xl border border-secondary/40 bg-white p-4 shadow-xl shadow-primary/15 dark:bg-neutral-900 dark:shadow-black/60"
        >
          <p className="text-sm font-extrabold text-black dark:text-white">Configuración</p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-black dark:text-white">Voz</p>
              <p className="text-xs text-black/60 dark:text-white/60">Dice "¡Correcto!" y "Se acabó el tiempo"</p>
            </div>

            {/* Interruptor (switch): verde = activado */}
            <button
              type="button"
              role="switch"
              aria-checked={voiceOn}
              aria-label="Voz"
              onClick={toggleVoice}
              className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                voiceOn ? 'bg-contrast' : 'bg-black/20 dark:bg-white/20'
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  voiceOn ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
                    {/* Tema: claro, oscuro o automático */}
          <div className="mt-4 border-t border-secondary/30 pt-4">
            <p className="text-sm font-semibold text-black dark:text-white">Tema</p>
            <p className="text-xs text-black/60 dark:text-white/60">Auto usa el tema de tu sistema</p>

            <div role="group" aria-label="Tema" className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-black/5 p-1 dark:bg-white/10">
              {themeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => chooseTheme(option.value)}
                  aria-pressed={theme === option.value}
                  className={`cursor-pointer rounded-lg px-2 py-1.5 text-sm font-bold transition ${
                    theme === option.value
                      ? 'bg-white text-primary shadow dark:bg-neutral-700 dark:text-white'
                      : 'text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SettingsMenu