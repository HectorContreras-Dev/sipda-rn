import { useState, type FormEvent } from 'react'
import Input from './Input'
import { API_URL } from '../config'

// Usuario tal como lo regresa el panel de administración
export interface AdminUser {
  id: number
  name: string
  last_name: string
  email: string
  role: 'user' | 'admin'
  blocked_at: string | null
  created_at: string
  attempts: number
}

// Formulario del panel para crear cuentas nuevas.
// onCreated: avisa al panel la cuenta creada, para agregarla a la tabla sin recargar
function CreateUserForm({ onCreated }: { onCreated: (user: AdminUser) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'user' | 'admin'>('user')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function close() {
    setIsOpen(false)
    setName('')
    setLastName('')
    setEmail('')
    setPassword('')
    setRole('user')
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          last_name: lastName.trim(),
          email,
          password,
          role,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? 'No se pudo crear la cuenta.')
        return
      }

      onCreated(data.user)
      close()
    } catch {
      setError('No se pudo conectar con el servidor. Intenta más tarde.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white shadow-md shadow-primary/30 transition hover:bg-primary/80 dark:shadow-black/60"
      >
        + Nueva cuenta
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-3xl border border-secondary/40 bg-white p-6 shadow-lg shadow-primary/10 dark:bg-primary/10 dark:shadow-black/60"
    >
      <h3 className="text-lg font-extrabold text-black dark:text-white">Nueva cuenta</h3>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input
          id="new-name"
          label="Nombre(s)"
          required
          minLength={2}
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          id="new-last-name"
          label="Apellidos"
          required
          minLength={2}
          maxLength={50}
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
        <Input
          id="new-email"
          label="Correo electrónico"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          id="new-password"
          label="Contraseña"
          hint="Mínimo 6 caracteres. Compártela con la persona para que pueda entrar."
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-role" className="text-sm font-semibold text-black dark:text-white">
            Rol
          </label>
          <select
            id="new-role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
            className="w-full rounded-xl border border-secondary/50 bg-white px-4 py-3 text-black focus:border-contrast focus:outline-none focus:ring-4 focus:ring-contrast/20 dark:bg-black/40 dark:text-white"
          >
            <option value="user">Usuario</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-black dark:text-white">
          ✕ {error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
        <button
          type="button"
          onClick={close}
          className="cursor-pointer rounded-xl px-4 py-2 text-sm font-bold text-black transition hover:bg-secondary/20 dark:text-white"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

export default CreateUserForm