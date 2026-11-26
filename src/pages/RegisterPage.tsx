import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { isInstitutionalEmail, useAuth } from '../auth/AuthContext'

export function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'administrador' ? '/admin/explorar' : '/explorar'} replace />
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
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
    <main className="app-shell grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-[2rem] border border-blue-100 bg-white shadow-2xl shadow-blue-900/10">
        <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-7 text-center text-white sm:px-9 sm:py-9">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/20 bg-white/10 text-sm font-extrabold tracking-wide">TG</span>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-blue-100">Biblioteca académica</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Crear cuenta</h1>
          <p className="mt-3 text-sm leading-6 text-blue-50/90 sm:text-base">El registro crea una cuenta con el rol de consultor.</p>
        </div>

        <form onSubmit={submit} className="space-y-4 p-6 sm:p-8">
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
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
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
            <span className="text-xs text-warm-gray">Mínimo 8 caracteres.</span>
          </label>
          <label className="grid gap-1.5 text-sm">
            Confirmar contraseña
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="min-h-10 w-full rounded-inputs border border-stone-muted px-3 pr-11 focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-warm-gray transition-colors hover:text-cyan-edge"
                aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                title={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showConfirmPassword ? (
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
          {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="min-h-10 w-full rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover disabled:opacity-50"
          >
            {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="mx-6 mb-6 mt-5 text-center text-sm text-warm-gray sm:mx-8">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-cyan-edge hover:underline">
            Inicia sesión
          </Link>
        </p>
      </section>
    </main>
  )
}
