import { useState, type InputHTMLAttributes } from 'react'

// Campo de formulario con etiqueta y texto de ayuda opcional.
// Acepta cualquier prop normal de <input> (type, value, onChange, required...)
// Si type="password", agrega un botón de ojo para mostrar u ocultar la contraseña
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  hint?: string
}

function Input({ id, label, hint, type, ...inputProps }: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  // Si es contraseña y el ojo está activo, se muestra como texto normal
  const inputType = isPassword && showPassword ? 'text' : type

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-black dark:text-white">
        {label}
      </label>

      {/* relative: para poner el ojo encima del campo, a la derecha */}
      <div className="relative">
        <input
          id={id}
          type={inputType}
          {...inputProps}
          className={`w-full rounded-xl border border-secondary/50 bg-white px-4 py-3 text-black placeholder:text-black/40 focus:border-contrast focus:outline-none focus:ring-4 focus:ring-contrast/20 dark:bg-black/40 dark:text-white dark:placeholder:text-white/50 ${
            isPassword ? 'pr-12' : ''
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-xl text-black/50 transition hover:text-black dark:text-white/50 dark:hover:text-white"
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
              {showPassword ? (
                // Ojo tachado: la contraseña está visible, presiona para ocultarla
                <>
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <line x1="2" x2="22" y1="2" y2="22" />
                </>
              ) : (
                // Ojo abierto: la contraseña está oculta, presiona para verla
                <>
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        )}
      </div>

      {hint && <p className="text-xs text-black/60 dark:text-white/60">{hint}</p>}
    </div>
  )
}

export default Input