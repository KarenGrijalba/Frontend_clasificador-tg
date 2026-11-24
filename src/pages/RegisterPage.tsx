import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { isInstitutionalEmail, useAuth } from '../auth/AuthContext'

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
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
    if (!isInstitutionalEmail(email)) {
      setError('El correo debe terminar en @correounivalle.edu.co.')
      return
    }
    setSubmitting(true)
    try {
      await register(name, email, password)
      navigate('/explorar', { replace: true })
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'No se pudo crear la cuenta.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-stone-canvas px-4 py-10">
      <section className="w-full max-w-md rounded-cards border border-stone-border bg-pure-white p-6 sm:p-8">
        <p className="text-sm text-warm-gray">Sistema de clasificación de trabajos de grado</p>
        <h1 className="mt-3 font-display text-3xl text-ink-black">Crear cuenta</h1>
        <p className="mt-2 text-sm text-warm-gray">
          El registro crea una cuenta con el rol de consultor.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="grid gap-1.5 text-sm">
            Nombre
            <input
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Correo institucional
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              placeholder="nombre@correounivalle.edu.co"
              pattern="^[^@\s]+@correounivalle\.edu\.co$"
              title="Usa tu correo @correounivalle.edu.co"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Contraseña
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              required
            />
            <span className="text-xs text-warm-gray">Mínimo 8 caracteres.</span>
          </label>
          {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="min-h-10 w-full rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge disabled:opacity-50"
          >
            {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-warm-gray">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-cyan-edge hover:underline">
            Inicia sesión
          </Link>
        </p>
      </section>
    </main>
  )
}
