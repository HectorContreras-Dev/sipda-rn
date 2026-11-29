import confetti from 'canvas-confetti'

// Insignia del perfil al aprobar los 3 exámenes. Cada clic lanza confeti
// label: texto de la insignia (cambia entre el Perfil y el Inicio)
function CompletedBadge({ label = '★ Abecedario LSM completado' }: { label?: string }) {
  function celebrate() {
    confetti({
      particleCount: 150,
      spread: 200,
      origin: { y: 0.4 },
      // Colores de la app + el amarillo de las estrellas
      colors: ['#7A4E2D', '#A7876F', '#6B8F71', '#FCD34D'],
      // Si la persona pidió reducir animaciones en su sistema, no se lanza
      disableForReducedMotion: true,
    })
  }

  return (
    <button
      type="button"
      onClick={celebrate}
      className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-300 px-4 py-1.5 text-sm font-extrabold text-black shadow-md transition hover:scale-105 active:scale-95"
    >
           {label}
    </button>
  )
}

export default CompletedBadge