import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              required
            />
          </label>
          {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="min-h-10 w-full rounded-full bg-cyan-signal px-4 text-sm font-medium text-pure-white disabled:opacity-50"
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

        <div className="mt-6 rounded-cards border border-stone-border bg-stone-canvas p-3 text-xs leading-5 text-warm-gray">
          Cuenta de demostración: <strong>admin@correounivalle.edu.co</strong>
          <br />
          Contraseña: <strong>AdminDemo2026!</strong>
        </div>
      </section>
    </main>
  )
}
