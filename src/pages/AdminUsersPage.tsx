import { useEffect, useState, type FormEvent } from 'react'
import { useAuth, type UserFormData, type UserRole, type UserStatus } from '../auth/AuthContext'
import { Modal } from '../components/ui/Modal'
import { PageHero } from '../components/ui/PageHero'
import { Toast } from '../components/ui/Toast'

const EMPTY_FORM: UserFormData = {
  name: '',
  email: '',
  password: '',
  role: 'consultor',
  status: 'activo',
}

export function AdminUsersPage() {
  const {
    user,
    users,
    usersLoaded,
    createUser,
    updateUser,
    deactivateUser,
    loadUsers,
  } = useAuth()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<UserStatus | ''>('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<UserFormData>(EMPTY_FORM)
  const [formOpen, setFormOpen] = useState(false)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [deactivatingUserId, setDeactivatingUserId] = useState<string | null>(null)
  const [savingUser, setSavingUser] = useState(false)
  const [usersLoading, setUsersLoading] = useState(!usersLoaded)

  useEffect(() => {
    if (usersLoaded) {
      setUsersLoading(false)
      return
    }

    let active = true
    setUsersLoading(true)
    loadUsers()
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los usuarios.',
          )
        }
      })
      .finally(() => {
        if (active) setUsersLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadUsers, usersLoaded])

  const editing = users.find((account) => account.id === editingId)
  const normalizedQuery = query.trim().toLowerCase()
  const filteredUsers = users.filter((account) => {
    const matchesQuery = `${account.id} ${account.name} ${account.email}`
      .toLowerCase()
      .includes(normalizedQuery)
    const matchesStatus = !statusFilter || account.status === statusFilter
    return matchesQuery && matchesStatus
  })

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setFormOpen(true)
  }

  function openEdit(id: string) {
    const account = users.find((item) => item.id === id)
    if (!account) return
    setEditingId(id)
    setForm({
      name: account.name,
      email: account.email,
      password: '',
      status: account.status,
      role: account.role,
    })
    setError('')
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
  }

  async function saveUser(event: FormEvent) {
    event.preventDefault()
    if (savingUser) return
    setError('')
    setSavingUser(true)
    try {
      if (editingId) {
        await updateUser(editingId, form)
      } else {
        await createUser(form)
      }
      closeForm()
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'No se pudo guardar el usuario.'
      try {
        await loadUsers()
        setError(message)
      } catch (loadError) {
        const reloadMessage = loadError instanceof Error
          ? loadError.message
          : 'No se pudo actualizar el listado de usuarios.'
        setError(`${message} ${reloadMessage}`)
      }
    } finally {
      setSavingUser(false)
    }
  }

  function change<K extends keyof UserFormData>(key: K, value: UserFormData[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function markUserInactive(id: string, name: string) {
    setError('')
    setStatusMessage('')
    setDeactivatingUserId(id)
    try {
      await deactivateUser(id)
      setStatusMessage(`El usuario “${name}” se inactivó correctamente.`)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'No se pudo inactivar el usuario.')
    } finally {
      setDeactivatingUserId(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl">
      <PageHero
        eyebrow="Administración · Accesos"
        title="Gestión de usuarios"
        description="Administra las cuentas, roles y estados de acceso a la plataforma."
      />
      <div className="-mt-5 mb-5 flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover"
        >
          + Crear usuario
        </button>
      </div>

      {error && !formOpen && (
        <Toast message={error} variant="error" onDismiss={() => setError('')} />
      )}
      {statusMessage && (
        <Toast message={statusMessage} variant="success" onDismiss={() => setStatusMessage('')} />
      )}

      <div className="overflow-x-auto rounded-cards border border-stone-border bg-pure-white p-4">
        <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
            placeholder="Buscar por código, nombre o correo"
            aria-label="Buscar usuarios"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as UserStatus | '')}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
            aria-label="Filtrar usuarios por estado"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-border text-xs text-warm-gray">
              <th className="px-3 py-3 font-medium">ID</th>
              <th className="px-3 py-3 font-medium">Nombre</th>
              <th className="px-3 py-3 font-medium">Correo</th>
              <th className="px-3 py-3 font-medium">Estado</th>
              <th className="px-3 py-3 font-medium">Rol</th>
              <th className="px-3 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usersLoading ? (
              <tr><td colSpan={6} className="px-3 py-8 text-center text-sm text-warm-gray">Cargando usuarios…</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-sm text-warm-gray">
                  No se encontraron usuarios.
                </td>
              </tr>
            ) : filteredUsers.map((account) => (
              <tr
                key={account.id}
                className={`border-b border-stone-border last:border-b-0 ${
                  account.status === 'inactivo' ? 'bg-stone-canvas' : ''
                }`}
              >
                <td className={`px-3 py-4 text-xs text-warm-gray ${account.status === 'inactivo' ? 'opacity-50' : ''}`}>{account.id}</td>
                <td className={`px-3 py-4 font-medium ${account.status === 'inactivo' ? 'opacity-50' : ''}`}>{account.name}</td>
                <td className={`px-3 py-4 text-warm-gray ${account.status === 'inactivo' ? 'opacity-50' : ''}`}>{account.email}</td>
                <td className={`px-3 py-4 capitalize ${account.status === 'inactivo' ? 'opacity-50' : ''}`}>{account.status}</td>
                <td className={`px-3 py-4 capitalize ${account.status === 'inactivo' ? 'opacity-50' : ''}`}>{account.role}</td>
                <td className="px-3 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(account.id)}
                      className="grid size-8 place-items-center rounded-md border border-blue-300 bg-blue-50 text-blue-700 text-xs transition-colors hover:border-blue-400 hover:bg-blue-100"
                      aria-label={`Editar ${account.name}`}
                      title="Editar"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      onClick={() => void markUserInactive(account.id, account.name)}
                      disabled={
                        account.id === user?.id
                        || account.status === 'inactivo'
                        || deactivatingUserId !== null
                      }
                      className="grid size-8 shrink-0 place-items-center rounded-md border border-red-300 bg-red-50 text-red-700 text-xs transition-colors hover:border-red-400 hover:bg-red-100 disabled:opacity-40"
                      aria-label={
                        deactivatingUserId === account.id
                          ? `Inactivando ${account.name}`
                          : `Inactivar ${account.name}`
                      }
                      aria-busy={deactivatingUserId === account.id}
                      title={
                        account.id === user?.id
                          ? 'No puedes inactivar tu propia cuenta'
                          : account.status === 'inactivo'
                            ? 'El usuario ya está inactivo'
                            : deactivatingUserId === account.id
                              ? 'Inactivando…'
                              : 'Inactivar'
                      }
                    >
                      {deactivatingUserId === account.id ? (
                        <>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="size-4 animate-spin"
                          >
                            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" />
                          </svg>
                        </>
                      ) : '×'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={formOpen}
        title={editingId ? `Editar usuario: ${editing?.name ?? ''}` : 'Crear usuario'}
        onClose={closeForm}
      >
        <form onSubmit={saveUser} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              Nombre
              <input
                value={form.name}
                onChange={(event) => change('name', event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
                required
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              Correo institucional
              <input
                type="email"
                value={form.email}
                onChange={(event) => change('email', event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
                pattern="^[^@\s]+@correounivalle\.edu\.co$"
                required
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              Estado
              <select
                value={form.status}
                onChange={(event) => change('status', event.target.value as UserStatus)}
                disabled={!editingId}
                className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-sm">
              Rol
              <select
                value={form.role}
                onChange={(event) => change('role', event.target.value as UserRole)}
                className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3"
              >
                <option value="consultor">Consultor</option>
                <option value="administrador">Administrador</option>
              </select>
            </label>
          </div>
          <label className="grid gap-1.5 text-sm">
            {editingId ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={form.password}
              onChange={(event) => change('password', event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3"
              required={!editingId}
            />
          </label>
          {editing && (
            <div className="grid gap-4 border-t border-stone-border pt-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                Fecha de creación
                <input
                  type="date"
                  value={editing.createdAt}
                  readOnly
                  className="min-h-10 rounded-inputs border border-stone-muted bg-stone-canvas px-3 text-warm-gray"
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                Última modificación
                <input
                  type="date"
                  value={editing.modifiedAt}
                  readOnly
                  className="min-h-10 rounded-inputs border border-stone-muted bg-stone-canvas px-3 text-warm-gray"
                />
              </label>
            </div>
          )}
          {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-stone-border pt-4">
            <button
              type="button"
              onClick={closeForm}
              className="min-h-9 rounded-full border border-stone-border px-4 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savingUser}
              aria-busy={savingUser}
              className="min-h-9 rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover disabled:opacity-50"
            >
              {savingUser ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
