import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
    try {
      await updateProfile(name, email, password || undefined)
      setPassword('')
      setConfirmPassword('')
      setMessage('La información del perfil se actualizó.')
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'No se pudo actualizar el perfil.')
    }
  }

  return (
    <section className="max-w-2xl">
      <p className="text-sm text-warm-gray">Mi cuenta</p>
      <h1 className="mt-2 font-display text-3xl text-ink-black">Editar perfil</h1>

      <form
        onSubmit={submit}
        className="mt-6 space-y-5 rounded-cards border border-stone-border bg-pure-white p-6"
      >
        <label className="grid gap-1.5 text-sm">
          Nombre
          <input
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted px-3"
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          Correo
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted px-3"
            pattern="^[^@\s]+@correounivalle\.edu\.co$"
            title="Usa tu correo @correounivalle.edu.co"
            required
          />
        </label>
        <div className="border-t border-stone-border pt-5">
          <h2 className="text-sm font-medium">Cambiar contraseña</h2>
          <p className="mt-1 text-xs text-warm-gray">
            Deja estos campos vacíos si no deseas cambiarla.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              Nueva contraseña
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              Confirmar contraseña
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
              />
            </label>
          </div>
        </div>
        <label className="grid gap-1.5 text-sm">
          Rol
          <input
            value={user?.role === 'administrador' ? 'Administrador' : 'Consultor'}
            readOnly
            className="min-h-10 rounded-inputs border border-stone-border bg-stone-canvas px-3 text-warm-gray"
          />
          <span className="text-xs text-warm-gray">El rol no se puede cambiar.</span>
        </label>

        {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
        {message && <p role="status" className="text-sm text-warm-gray">{message}</p>}
        <div className="flex justify-end border-t border-stone-border pt-4">
          <button
            type="submit"
            className="min-h-9 rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge"
          >
            Guardar cambios
          </button>
        </div>
      </form>
    </section>
  )
}
