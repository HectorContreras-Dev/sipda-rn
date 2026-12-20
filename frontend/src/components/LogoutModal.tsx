import { useEffect } from 'react'

// Alerta para confirmar antes de cerrar sesión
function LogoutModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  // Bloquea el scroll de atrás y permite cerrar con Esc
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onCancel])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl border border-secondary/40 bg-white p-6 text-center shadow-2xl dark:bg-black animate-slide-up motion-reduce:animate-none"
      >
        <span className="text-5xl">👋</span>
        <h2 id="logout-title" className="mt-3 text-xl font-extrabold text-black dark:text-white">
          ¿Cerrar sesión?
        </h2>
        <p id="logout-description" className="mt-2 text-sm text-black/70 dark:text-white/70">
          Tendrás que volver a iniciar sesión para seguir practicando.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <button
            type="button"
            onClick={onConfirm}
            autoFocus
            className="flex-1 cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary/80 dark:text-black"
          >
            Sí, cerrar sesión
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 cursor-pointer rounded-xl px-4 py-2 text-sm font-bold text-black transition hover:bg-secondary/20 dark:text-white"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}

export default LogoutModal