import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import AttemptsCard from '../components/AttemptsCard'
import { API_URL } from '../config'
import DangerZone from '../components/DangerZone'
import { useProgress } from '../hooks/useProgress'
import { letters } from '../data/letters'
import { useExams } from '../hooks/useExams'
import ExamStars from '../components/ExamStars'
import ExamsSection from '../components/ExamsSection'
import CompletedBadge from '../components/CompletedBadge'
import EditNameForm from '../components/EditNameForm'

interface User {
  id: number
  name: string
  last_name: string
  email: string
  created_at: string
  role: string
}

const stats = ['Letras completadas', 'Intentos totales', 'Precisión promedio']

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function ProfilePage() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
    const [isEditingName, setIsEditingName] = useState(false)
    // Progreso del modo prueba (null mientras carga)
    // Progreso del modo prueba (null mientras carga). Al cambiar progressKey se vuelve a pedir
  const [progressKey, setProgressKey] = useState(0)
  const progress = useProgress(progressKey)
    // Estado de los 3 exámenes (también se vuelve a pedir al borrar el progreso)
  const exams = useExams(progressKey)
    // true si ya aprobó los 3 exámenes (las 3 estrellas)
  const allExamsPassed = exams !== null && exams.every((exam) => exam.passed)

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('token')

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })

                // 401 = sesión inválida · 403 = cuenta bloqueada
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token')
          navigate('/login', { replace: true })
          return
        }

        const data = await response.json()
        setUser(data.user)
      } catch {
        setError('No se pudo cargar tu perfil. Intenta más tarde.')
      }
    }

    loadUser()
  }, [navigate])

    const memberSince = user
    ? new Date(user.created_at).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
    : ''

  // Nombre completo: nombre(s) + apellidos
  const fullName = user ? `${user.name} ${user.last_name}`.trim() : ''

  return (
        <AppLayout userName={fullName || undefined} isAdmin={user?.role === 'admin'}>
      <Link
        to="/home"
        className="mb-6 inline-flex items-center gap-2 rounded-xl px-4 py-2 font-bold text-primary transition hover:bg-secondary/20"
      >
        ← Al inicio
      </Link>

      {error && (
        <p
          role="alert"
          className="rounded-lg border-l-4 border-black bg-black/5 px-4 py-3 text-sm font-medium text-black dark:border-white dark:bg-white/10 dark:text-white"
        >
          ✕ {error}
        </p>
      )}

      {!user && !error && (
        <p className="py-10 text-center text-black/60 dark:text-white/60">Cargando perfil…</p>
      )}

      {user && (
        <>
          {/* Encabezado del perfil */}
          <section className="rounded-3xl bg-primary p-8 text-white shadow-2xl shadow-primary/20 dark:bg-primary/25 sm:p-10">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-contrast text-3xl font-extrabold text-black">
                {getInitials(fullName)}
              </div>

              <div className="text-center sm:text-left">
                <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-contrast sm:mx-0" />
                                <div className="flex items-center justify-center gap-2 sm:justify-start">
                  <h1 className="text-3xl font-extrabold">{fullName}</h1>
                                    <button
                    type="button"
                    onClick={() => setIsEditingName(!isEditingName)}
                    aria-label="Editar nombre"
                    aria-expanded={isEditingName}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl opacity-70 transition hover:bg-white/15 hover:opacity-100 active:scale-90"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.17 6.81a1 1 0 0 0-3.98-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z" />
                      <path d="m15 5 4 4" />
                    </svg>
                  </button>
                </div>

                {isEditingName && (
                  <EditNameForm
                    name={user.name}
                    lastName={user.last_name}
                    onCancel={() => setIsEditingName(false)}
                    onSaved={(name, lastName) => {
                      setUser({ ...user, name, last_name: lastName })
                      setIsEditingName(false)
                    }}
                  />
                )}
                <p className="mt-1 opacity-90">{user.email}</p>
                <p className="mt-1 text-sm opacity-75">Miembro desde {memberSince}</p>
                {allExamsPassed && <CompletedBadge />}
              </div>
              
              {/* Estrellas de los exámenes, a la derecha del nombre */}
              <div className="sm:ml-auto">
                <ExamStars exams={exams} />
              </div>
            </div>
          </section>

          {/* Progreso */}
          <section className="mt-10">
            <h2 className="text-2xl font-extrabold text-black dark:text-white">Tu progreso</h2>

            <div className="mt-5 grid items-start gap-4 sm:grid-cols-3">
            {stats.map((label) =>
                label === 'Intentos totales' ? (
                  <AttemptsCard key={label} items={progress?.letters ?? []} />
                ) : (
                  <div
                    key={label}
                    className="rounded-3xl border border-secondary/40 bg-white p-6 shadow-lg shadow-primary/10 dark:bg-primary/10 dark:shadow-black/60"
                  >
                                        <p className="text-4xl font-extrabold text-primary">
                      {label === 'Letras completadas'
                        ? `${progress?.completed_letter_ids.length ?? 0}/${letters.length}`
                        : progress?.accuracy != null
                          ? `${progress.accuracy}%`
                          : '—'}
                    </p>
                    <p className="mt-2 font-semibold text-black dark:text-white">{label}</p>
                    <p className="mt-1 text-xs text-black/50 dark:text-white/50">
                      {label === 'Letras completadas' ? 'Correctas en el modo prueba' : 'Intentos correctos'}
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
                    <ExamsSection exams={exams} />
         <DangerZone onProgressReset={() => setProgressKey((previous) => previous + 1)} />
        </>
      )}
    </AppLayout>
  )
}

export default ProfilePage