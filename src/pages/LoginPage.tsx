import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { user, login, sessionError } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'administrador' ? '/admin/explorar' : '/explorar'} replace />
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const role = await login(email, password)
      navigate(role === 'administrador' ? '/admin/explorar' : '/explorar', { replace: true })
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'No se pudo iniciar sesión.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-stone-canvas px-4 py-10">
      <section className="w-full max-w-md rounded-cards border border-stone-border bg-pure-white p-6 sm:p-8">
        <p className="text-sm text-warm-gray">Sistema de clasificación de trabajos de grado</p>
        <h1 className="mt-3 font-display text-3xl text-ink-black">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-warm-gray">
          Ingresa con tu correo institucional para continuar.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="grid gap-1.5 text-sm">
            Correo
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              placeholder="nombre@correounivalle.edu.co"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Contraseña
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-10 w-full rounded-inputs border border-stone-muted px-3 pr-11 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-warm-gray transition-colors hover:text-cyan-edge"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a15.7 15.7 0 0 1-2.1 2.7" />
                    <path d="M6.2 6.2C3.8 8 2.5 12 2.5 12s3.5 6 9.5 6a9.5 9.5 0 0 0 3-.5" />
                    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                  </svg>
                )}
              </button>
            </div>
          </label>
          {(error || sessionError) && (
            <p role="alert" className="text-sm text-warm-gray">{error || sessionError}</p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="min-h-10 w-full rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge disabled:opacity-50"
          >
            {submitting ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-warm-gray">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="text-cyan-edge hover:underline">
            Regístrate
          </Link>
        </p>
      </section>
    </main>
  )
}
