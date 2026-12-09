import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import CameraView from '../components/CameraView'
import { letters, type Letter } from '../data/letters'
import { examTitles, useExams, type ExamType } from '../hooks/useExams'
import { API_URL } from '../config'

const COUNTDOWN_S = 3 // Cuenta antes de cada letra
const TIME_LIMIT_S = 6 // Tiempo para hacer cada letra
const FEEDBACK_MS = 1200 // Cuánto se muestra "Correcta / Incorrecta" antes de la siguiente

// intro: instrucciones · countdown: 3-2-1 · active: haciendo la seña
// feedback: resultado de la letra · finished: calificación final
type Phase = 'intro' | 'countdown' | 'active' | 'feedback' | 'finished'

// Revuelve una copia de la lista (Fisher-Yates)
function shuffled<T>(list: T[]) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Letras de cada examen, en orden al azar. Las de movimiento son las que tienen video
function buildQuestions(type: ExamType, count: number): Letter[] {
  if (type === 'static') return shuffled(letters.filter((item) => !item.video_url))
  if (type === 'motion') return shuffled(letters.filter((item) => item.video_url))
  return shuffled(letters).slice(0, count)
}

function ExamPage() {
  const { type } = useParams()
  const exams = useExams()
  const exam = exams?.find((item) => item.type === type)

  const [phase, setPhase] = useState<Phase>('intro')
  const [questions, setQuestions] = useState<Letter[]>([])
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  // true/false por cada letra ya contestada
  const [answers, setAnswers] = useState<boolean[]>([])
  const [startedAt, setStartedAt] = useState(0)
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null)
  const [saveError, setSaveError] = useState(false)

  const current = questions[index]
  const correctCount = answers.filter(Boolean).length

  function start() {
    if (!exam) return
    setQuestions(buildQuestions(exam.type, exam.questions))
    setIndex(0)
    setAnswers([])
    setResult(null)
    setSaveError(false)
    setStartedAt(Date.now())
    setCount(COUNTDOWN_S)
    setPhase('countdown')
  }

  // Registra la respuesta de la letra actual (un solo intento por letra)
  function answer(isCorrect: boolean) {
    if (phase !== 'active') return
    setAnswers((previous) => [...previous, isCorrect])
    setPhase('feedback')
  }

  // Guarda el resultado en el backend y muestra la calificación
  async function finish(finalAnswers: boolean[]) {
    if (!exam) return
    const correct = finalAnswers.filter(Boolean).length
    const total = finalAnswers.length
    setPhase('finished')
    // Por si falla el guardado, se calcula aquí también
    setResult({ score: Math.round((correct / total) * 100), passed: correct * 100 >= total * 80 })

    try {
      const response = await fetch(`${API_URL}/api/exams/${exam.type}/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          correct,
          total,
          duration_seconds: Math.round((Date.now() - startedAt) / 1000),
        }),
      })
      if (!response.ok) {
        setSaveError(true)
        return
      }
      setResult(await response.json())
    } catch {
      setSaveError(true)
    }
  }

  // useEffectEvent: funciones que el reloj llama con los valores más recientes
  const onTimeUp = useEffectEvent(() => answer(false))
  const goToNext = useEffectEvent(() => {
    if (answers.length === questions.length) {
      finish(answers)
    } else {
      setIndex((previous) => previous + 1)
      setCount(COUNTDOWN_S)
      setPhase('countdown')
    }
  })

  // Reloj: baja count cada segundo en la cuenta 3-2-1 y en el tiempo de cada letra
  useEffect(() => {
    if (phase !== 'countdown' && phase !== 'active') return
    const timeoutId = setTimeout(() => {
      if (count > 1) {
        setCount(count - 1)
      } else if (phase === 'countdown') {
        setPhase('active')
        setCount(TIME_LIMIT_S)
      } else {
        onTimeUp()
      }
    }, 1000)
    return () => clearTimeout(timeoutId)
  }, [phase, count])

  // Después de mostrar "Correcta / Incorrecta", pasa a la siguiente letra (o termina)
  useEffect(() => {
    if (phase !== 'feedback') return
    const timeoutId = setTimeout(() => goToNext(), FEEDBACK_MS)
    return () => clearTimeout(timeoutId)
  }, [phase])

  // --- Casos especiales: examen inexistente, cargando o bloqueado ---
  const backLink = (
    <Link
      to="/profile"
      className="mb-3 inline-flex items-center gap-2 self-start rounded-xl px-4 py-2 font-bold text-primary transition hover:bg-secondary/20"
    >
      ← Volver al perfil
    </Link>
  )

  if (type !== 'static' && type !== 'motion' && type !== 'general') {
    return (
      <AppLayout>
        {backLink}
        <p role="alert" className="font-medium text-black dark:text-white">✕ Ese examen no existe.</p>
      </AppLayout>
    )
  }

  if (!exams) {
    return (
      <AppLayout>
        <p className="py-10 text-center text-black/60 dark:text-white/60">Cargando examen…</p>
      </AppLayout>
    )
  }

  if (!exam?.unlocked) {
    return (
      <AppLayout>
        {backLink}
        <p role="alert" className="font-medium text-black dark:text-white">
          🔒 Este examen todavía está bloqueado. Revisa en tu perfil qué te falta para desbloquearlo.
        </p>
      </AppLayout>
    )
  }

  const lastAnswer = answers.at(-1)
  const inProgress = phase === 'countdown' || phase === 'active' || phase === 'feedback'

  return (
    <AppLayout fullScreen>
      {backLink}

      <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[1fr_360px]">
        <div className="flex items-center justify-center lg:min-h-0 lg:@container-size">
          <div className="relative w-full lg:w-[min(100cqw,calc(100cqh*16/9))]">
            <CameraView
              targetLetter={current?.letter}
              active={phase === 'active'}
              onSuccess={() => answer(true)}
            />

            {/* Antes de empezar */}
            {phase === 'intro' && (
              <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/50">
                <button
                  type="button"
                  onClick={start}
                  className="cursor-pointer rounded-2xl bg-contrast px-8 py-4 text-2xl font-extrabold text-black transition hover:scale-105"
                >
                  Comenzar examen
                </button>
              </div>
            )}

            {/* Cuenta 3-2-1 con la letra que sigue */}
            {phase === 'countdown' && current && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-3xl bg-black/40 text-white">
                <p className="text-2xl font-bold">Prepárate para la</p>
                <p className="text-7xl font-extrabold">{current.letter}</p>
                <p className="text-5xl font-extrabold opacity-80">{count}</p>
              </div>
            )}

            {/* Tiempo restante */}
            {phase === 'active' && (
              <p className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1 text-lg font-bold text-white">
                ⏱ {count}s
              </p>
            )}

            {/* Resultado de la letra */}
            {phase === 'feedback' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-3xl bg-black/50">
                <p
                  className={`rounded-2xl px-6 py-3 text-3xl font-extrabold ${
                    lastAnswer ? 'bg-contrast text-black' : 'bg-white text-black'
                  }`}
                >
                  {lastAnswer ? '✓ Correcta' : '✕ Incorrecta'}
                </p>
              </div>
            )}

            {/* Calificación final */}
            {phase === 'finished' && result && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl bg-black/70 p-6 text-center text-white">
                <p className="text-6xl font-extrabold">{result.score} %</p>
                <p className="text-xl font-bold">
                  {correctCount} de {questions.length} correctas
                </p>
                <p
                  className={`rounded-2xl px-6 py-3 text-2xl font-extrabold ${
                    result.passed ? 'bg-contrast text-black' : 'bg-white text-black'
                  }`}
                >
                  {result.passed ? '★ ¡Aprobado! Ganaste la estrella' : 'No aprobado, necesitas 80 %'}
                </p>
                {saveError && (
                  <p role="alert" className="text-sm font-medium">
                    ✕ No se pudo guardar el resultado. Revisa tu conexión.
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={start}
                    className="cursor-pointer rounded-xl bg-white px-5 py-2 font-bold text-black transition hover:bg-white/80"
                  >
                    Intentar de nuevo
                  </button>
                  <Link
                    to="/profile"
                    className="rounded-xl border border-white px-5 py-2 font-bold text-white transition hover:bg-white/10"
                  >
                    Ir a mi perfil
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-6 rounded-3xl border border-secondary/40 bg-white p-6 shadow-lg shadow-primary/10 dark:bg-primary/10 dark:shadow-black/60">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-black/60 dark:text-white/60">
              Examen
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-primary">{examTitles[exam.type]}</h1>
            <div className="my-4 h-1.5 w-16 rounded-full bg-contrast" />
            <p className="text-black/80 dark:text-white/80">
              {exam.questions} letras al azar. Tienes un solo intento de {TIME_LIMIT_S} segundos por
              letra. Se aprueba con 80 % de aciertos.
            </p>
          </div>

          {inProgress && current && (
            <div className="border-t border-secondary/30 pt-5">
              <p className="text-sm font-semibold text-black dark:text-white">
                Letra {index + 1} de {questions.length}
              </p>
              <p className="mt-2 text-7xl font-extrabold text-primary">{current.letter}</p>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-secondary/25">
                <div
                  className="h-full rounded-full bg-contrast transition-all duration-500"
                  style={{ width: `${(answers.length / questions.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </AppLayout>
  )
}

export default ExamPage