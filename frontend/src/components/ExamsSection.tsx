import { Link } from 'react-router-dom'
import { examTitles, type ExamStatus } from '../hooks/useExams'

// Texto de lo que falta para desbloquear cada examen
function requirementText(exam: ExamStatus) {
  const { done, needed } = exam.requirement
  if (exam.type === 'general') return `Aprueba los exámenes de Estáticas y Movimiento (${done}/${needed}).`
  const kind = exam.type === 'static' ? 'estáticas' : 'con movimiento'
  return `Completa las letras ${kind} en el modo prueba (${done}/${needed}).`
}

// Las 3 tarjetas de examen del perfil
function ExamsSection({ exams }: { exams: ExamStatus[] | null }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-extrabold text-black dark:text-white">Exámenes</h2>
      <p className="mt-1 text-black/70 dark:text-white/70">
        Un intento por letra. Se aprueba con 80 % de aciertos y ganas una estrella.
      </p>

      {!exams ? (
        <p className="py-6 text-black/60 dark:text-white/60">Cargando exámenes…</p>
      ) : (
        <div className="mt-5 grid items-start gap-4 sm:grid-cols-3">
          {exams.map((exam) => (
            <div
              key={exam.type}
              className={`flex h-full flex-col rounded-3xl border bg-white p-6 shadow-lg shadow-primary/10 dark:bg-primary/10 dark:shadow-black/60 ${
                exam.passed ? 'border-2 border-contrast' : 'border-secondary/40'
              } ${exam.unlocked ? '' : 'opacity-70'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xl font-extrabold text-black dark:text-white">{examTitles[exam.type]}</p>
                {exam.passed ? (
                  <span className="rounded-full bg-contrast px-3 py-1 text-xs font-semibold text-white dark:text-black">
                    Completado ✓
                  </span>
                ) : (
                  !exam.unlocked && (
                    <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-semibold text-black dark:bg-white/15 dark:text-white">
                      🔒 Bloqueado
                    </span>
                  )
                )}
              </div>

              <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                {exam.type === 'general' ? `${exam.questions} letras al azar` : `${exam.questions} letras`}
              </p>

              {exam.best_score !== null && (
                <p className="mt-3 text-sm font-semibold text-black dark:text-white">
                  Mejor calificación: {exam.best_score} %
                </p>
              )}

              {!exam.unlocked && (
                <p className="mt-3 text-sm text-black/70 dark:text-white/70">{requirementText(exam)}</p>
              )}

              {exam.unlocked && (
                <Link
                  to={`/examen/${exam.type}`}
                  className="mt-auto pt-5"
                >
                  <span className="block rounded-xl bg-primary px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-primary/80">
                    {exam.passed ? 'Repetir examen' : 'Presentar examen'}
                  </span>
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ExamsSection