import { useState, type FormEvent } from 'react'
import { API_URL } from '../config'
import Input from './Input'

interface EditNameFormProps {
  name: string
  lastName: string
  onSaved: (name: string, lastName: string) => void // Avisa a ProfilePage con los datos nuevos
  onCancel: () => void
}

// Cuadrito para editar nombre(s) y apellidos desde el perfil
function EditNameForm({ name, lastName, onSaved, onCancel }: EditNameFormProps) {
  // Empiezan con los valores actuales
  const [newName, setNewName] = useState(name)
  const [newLastName, setNewLastName] = useState(lastName)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ name: newName, last_name: newLastName }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? 'No se pudo guardar.')
        return
      }

      // Usa lo que regresó el servidor (ya sin espacios de más)
      onSaved(data.user.name, data.user.last_name)
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-5 text-left shadow-xl dark:bg-black/70"
    >
      <Input
        id="edit-name"
        label="Nombre(s)"
        value={newName}
        onChange={(event) => setNewName(event.target.value)}
        required
        minLength={2}
        maxLength={100}
        autoComplete="given-name"
        autoFocus
      />
      <Input
        id="edit-last-name"
        label="Apellidos"
        value={newLastName}
        onChange={(event) => setNewLastName(event.target.value)}
        required
        minLength={2}
        maxLength={100}
        autoComplete="family-name"
      />

      {error && (
        <p role="alert" className="text-sm font-medium text-black dark:text-white">
          ✕ {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-xl px-4 py-2 font-bold text-primary transition hover:bg-secondary/20"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-xl bg-contrast px-4 py-2 font-bold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}

export default EditNameForm