import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { letters } from '../data/letters'
import { useProgress } from '../hooks/useProgress'

interface LetterPickerProps {
  current: string // Letra que se está practicando
  basePath: '/practice' | '/intento' // A qué pantalla lleva
  disabled?: boolean // Para no cambiar a la mitad de un intento
}

// Botón "Cambiar letra" que despliega la cuadrícula de las 28 letras
function LetterPicker({ current, basePath, disabled = false }: LetterPickerProps) {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)
  const progress = useProgress()
  const completedIds = new Set(progress?.completed_letter_ids ?? [])
    // Posición de la letra actual en el abecedario, y sus vecinas
  const index = letters.findIndex((item) => item.letter === current)
  const prev = index > 0 ? letters[index - 1] : undefined
  const next = index < letters.length - 1 ? letters[index + 1] : undefined

  // Cierra al hacer clic fuera o al presionar Esc
  useEffect(() => {
    if (!isOpen) return
    function handleClick(event: MouseEvent) {
      if (!pickerRef.current?.contains(event.target as Node)) setIsOpen(false)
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

  function choose(letter: string) {
    setIsOpen(false)
    // Solo cambia la dirección: la cámara y la IA siguen cargadas
    if (letter !== current) navigate(`${basePath}/${letter}`)
  }

  return (
    <div ref={pickerRef}>
            <div className="flex gap-2">
        {/* Letra anterior */}
        <button
          type="button"
          onClick={() => prev && choose(prev.letter)}
          disabled={disabled || !prev}
          aria-label={prev ? `Letra anterior: ${prev.letter}` : 'No hay letra anterior'}
          className="shrink-0 cursor-pointer rounded-xl border border-secondary/50 px-3 py-2 font-bold text-primary transition hover:bg-secondary/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ← {prev?.letter}
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={disabled}
          aria-expanded={isOpen}
          aria-controls="letter-picker"
          className="flex flex-1 cursor-pointer items-center justify-between rounded-xl border border-secondary/50 px-4 py-2 font-bold text-primary transition hover:bg-secondary/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cambiar letra
          <span
            aria-hidden="true"
            className={`transition-transform duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
          >
            ▾
          </span>
        </button>

        {/* Letra siguiente */}
        <button
          type="button"
          onClick={() => next && choose(next.letter)}
          disabled={disabled || !next}
          aria-label={next ? `Letra siguiente: ${next.letter}` : 'No hay letra siguiente'}
          className="shrink-0 cursor-pointer rounded-xl border border-secondary/50 px-3 py-2 font-bold text-primary transition hover:bg-secondary/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {next?.letter} →
        </button>
      </div>

      {/* Se abre como cascada debajo del botón */}
      <div
        id="letter-picker"
        className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${
          isOpen && !disabled ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          {/* p-2: espacio para que el borde verde y el efecto al pasar el mouse no se corten */}
          <div className="grid grid-cols-5 gap-2.5 p-2 pt-4">
            {letters.map((item) => {
              const isCurrent = item.letter === current
              const isCompleted = completedIds.has(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => choose(item.letter)}
                  tabIndex={isOpen ? 0 : -1}
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`Letra ${item.letter}${isCompleted ? ', completada' : ''}`}
                  className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-xl text-xl font-extrabold transition hover:scale-105 ${
                    isCurrent
                      ? 'bg-primary text-white'
                      : 'bg-secondary/20 text-primary hover:bg-secondary/40'
                  } ${isCompleted && !isCurrent ? 'ring-2 ring-contrast' : ''}`}
                >
                  {item.letter}
                  {/* Palomita en la esquina, por dentro de la casilla para que no se corte */}
                  {isCompleted && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-contrast text-[10px] text-white dark:text-black"
                    >
                      ✓
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LetterPicker