import { examTitles, type ExamStatus, type ExamType } from '../hooks/useExams'

// Una estrella: rellena si aprobó el examen, solo delineada si le falta
// shine: brilla cuando ya tiene las 3 estrellas
function Star({ type, passed, big = false, shine = false }: { type: ExamType; passed: boolean; big?: boolean; shine?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        viewBox="0 0 24 24"
        role="img"
        aria-label={`Examen ${examTitles[type]}: ${passed ? 'aprobado' : 'pendiente'}`}
        className={`${big ? 'h-16 w-16' : 'h-10 w-10'} ${
          passed ? 'fill-amber-300 stroke-amber-300' : 'fill-none stroke-white/60'
        } ${shine ? 'motion-safe:animate-star-shine' : ''}`}
        strokeWidth={1.5}
        strokeLinejoin="round"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <span className={`text-xs font-semibold ${passed ? 'opacity-100' : 'opacity-60'}`}>{examTitles[type]}</span>
    </div>
  )
}

// Las 3 estrellas del perfil: Estáticas y Movimiento a los lados, General (grande) en el centro
function ExamStars({ exams }: { exams: ExamStatus[] | null }) {
  const passed = (type: ExamType) => exams?.find((exam) => exam.type === type)?.passed ?? false
  const allDone = passed('static') && passed('motion') && passed('general')

  return (
    <div className="flex items-end gap-4">
      <Star type="static" passed={passed('static')} shine={allDone} />
      <Star type="general" passed={passed('general')} big shine={allDone} />
      <Star type="motion" passed={passed('motion')} shine={allDone} />
    </div>
  )
}

export default ExamStars