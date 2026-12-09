import { useState } from 'react'
import type { LetterProgress } from '../hooks/useProgress'
import { letters } from '../data/letters'

// Las 28 letras en 4 columnas de 7 (A–G, H–M, N–S, T–Z)
const columns = [0, 1, 2, 3].map((i) => letters.slice(i * 7, i * 7 + 7))

// items: intentos por letra que vienen de GET /api/progress
function AttemptsCard({ items }: { items: LetterProgress[] }) {
  const [isOpen, setIsOpen] = useState(false)

  const total = items.reduce((sum, item) => sum + item.attempts, 0)
  // Para buscar rápido los intentos de cada letra por su id
  const byLetterId = new Map(items.map((item) => [item.letter_id, item]))

  return (
    // Fragmento: la tarjeta y la lista son dos piezas separadas de la cuadrícula del perfil
    <>
      {/* La tarjeta se queda siempre en su lugar */}
      <div className="rounded-3xl border border-secondary/40 bg-white p-6 shadow-lg shadow-primary/10 dark:bg-primary/10 dark:shadow-black/60">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="attempts-list"
          className="flex w-full cursor-pointer items-start justify-between text-left"
        >
          <div>
            <p className="text-4xl font-extrabold text-primary">{total}</p>
            <p className="mt-2 font-semibold text-black dark:text-white">Intentos totales</p>
            <p className="mt-1 text-xs text-black/50 dark:text-white/50">En el modo prueba</p>
          </div>

          <span
            className={`mt-2 text-2xl text-primary transition-transform duration-300 ${
              isOpen ? 'rotate-180' : ''
            }`}
          >
            ▾
          </span>
        </button>
      </div>

      {/* La lista se abre como cascada debajo de las 3 tarjetas, ocupando todo el ancho.
          sm:order-last la manda después de las otras tarjetas; en celular queda justo debajo de esta.
          -mt-4 (cerrada) cancela el espacio de la cuadrícula para que no quede un hueco */}
      <div
        id="attempts-list"
        className={`grid transition-[grid-template-rows,margin] duration-300 sm:order-last sm:col-span-3 ${
          isOpen ? 'grid-rows-[1fr]' : '-mt-4 grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="rounded-3xl border border-secondary/40 bg-white p-6 dark:bg-primary/10">
            {items.length === 0 ? (
              <p className="text-sm text-black/60 dark:text-white/60">
                Aún no tienes intentos. ¡Practica tu primera letra!
              </p>
            ) : (
              <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                {columns.map((column) => (
                  <ul key={column[0].id} className="space-y-2">
                    {column.map((letter) => {
                      const item = byLetterId.get(letter.id)
                      return (
                        <li key={letter.id} className={`flex items-center gap-3 ${item ? '' : 'opacity-50'}`}>
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/20 font-extrabold text-primary">
                            {letter.letter}
                          </span>
                          <span className="flex-1 text-sm text-black/80 dark:text-white/80">
                            {item
                              ? `${item.attempts} ${item.attempts === 1 ? 'intento' : 'intentos'}`
                              : 'Sin intentos'}
                          </span>
                          {item && (
                            <span className="rounded-full bg-contrast/20 px-2 py-0.5 text-xs font-semibold text-black dark:text-white">
                              {item.correct} ✓
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default AttemptsCard