import { useEffect, useState } from 'react'
import { API_URL } from '../config'

export type ExamType = 'static' | 'motion' | 'general'

export interface ExamStatus {
  type: ExamType
  questions: number // Cuántas letras tiene el examen
  unlocked: boolean
  passed: boolean
  best_score: number | null // Mejor calificación (0 a 100), null si no lo ha presentado
  requirement: { done: number; needed: number } // Avance para desbloquearlo
}

// Nombres que se muestran en pantalla
export const examTitles: Record<ExamType, string> = {
  static: 'Estáticas',
  motion: 'Movimiento',
  general: 'General',
}

// Pide el estado de los 3 exámenes a GET /api/exams. Mientras carga (o si falla) regresa null.
// reloadKey: si cambia, se vuelve a pedir (por ejemplo, después de borrar el progreso)
export function useExams(reloadKey = 0) {
  const [exams, setExams] = useState<ExamStatus[] | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await fetch(`${API_URL}/api/exams`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
        if (!response.ok) return
        const data = await response.json()
        if (!cancelled) setExams(data.exams)
      } catch {
        // Sin conexión: el perfil se muestra sin exámenes
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return exams
}