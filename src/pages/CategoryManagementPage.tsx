import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { getAdminCategories, saveCategory, setCategoryActive } from '../services/clasificadorApi'
import { Modal } from '../components/ui/Modal'
import { PageHero } from '../components/ui/PageHero'
import { Toast } from '../components/ui/Toast'
import type { CategoryStatus, ThesisCategory } from '../types/document'

export function CategoryManagementPage() {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<CategoryStatus | ''>('')
  const [editing, setEditing] = useState<ThesisCategory | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<CategoryStatus>('activo')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const queryClient = useQueryClient()
  async function invalidateCategoryData() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-categories'], refetchType: 'all' }),
      queryClient.invalidateQueries({ queryKey: ['categories'], refetchType: 'all' }),
      queryClient.invalidateQueries({ queryKey: ['documents'], refetchType: 'all' }),
    ])
  }

  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: getAdminCategories })
  const categories = categoriesQuery.data ?? []
  const saveMutation = useMutation({
    mutationFn: async () => {
      await saveCategory({ name: name.trim(), description: description.trim() }, editing?.id)
      if (editing && editing.status !== status) {
        await setCategoryActive(editing.id, status === 'activo')
      }
    },
    onSettled: invalidateCategoryData,
  })
  const deactivateMutation = useMutation({
    mutationFn: (category: ThesisCategory) => setCategoryActive(category.id, false),
    onMutate: () => {
      setError('')
      setStatusMessage('')
    },
    onSuccess: async (_result, category) => {
      await invalidateCategoryData()
      setStatusMessage(`La categoría “${category.name}” se inactivó correctamente.`)
    },
    onError: (statusError) => {
      setError(
        statusError instanceof Error
          ? statusError.message
          : 'No se pudo inactivar la categoría.',
      )
    },
  })
  const filtered = categories.filter((category) =>
    `${category.name} ${category.description}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!statusFilter || category.status === statusFilter),
  )

  function openCreate() {
    setError('')
    setEditing(null)
    setFormOpen(true)
    setName('')
    setDescription('')
    setStatus('activo')
  }

  function closeForm() {
    setEditing(null)
    setFormOpen(false)
    setName('')
    setDescription('')
    setStatus('activo')
  }

  function openEdit(category: ThesisCategory) {
    setError('')
    setEditing(category)
    setFormOpen(true)
    setName(category.name)
    setDescription(category.description)
    setStatus(category.status)
  }

  async function saveCategoryForm(event: FormEvent) {
    event.preventDefault()
    setError('')
    try {
      await saveMutation.mutateAsync()
      closeForm()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la categoría.')
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl">
      <PageHero
        eyebrow="Administración · Organización"
        title="Gestión de categorías"
        description="Organiza las áreas temáticas y mantén actualizada la biblioteca."
      />
      <div className="-mt-5 mb-5 flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover"
        >
          + Crear categoría
        </button>
      </div>

      {error && !formOpen && (
        <Toast message={error} variant="error" onDismiss={() => setError('')} />
      )}
      {statusMessage && (
        <Toast message={statusMessage} variant="success" onDismiss={() => setStatusMessage('')} />
      )}
      {categoriesQuery.error && (
        <p role="alert" className="mb-4 text-sm text-warm-gray">
          {categoriesQuery.error instanceof Error ? categoriesQuery.error.message : 'No se pudieron cargar las categorías.'}
        </p>
      )}
      <div className="rounded-cards border border-stone-border bg-pure-white p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
            placeholder="Buscar..."
            aria-label="Buscar categorías"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as CategoryStatus | '')}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
            aria-label="Filtrar categorías por estado"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>

        <div className="mt-4">
          {categoriesQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-warm-gray">Cargando categorías…</p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-warm-gray">
              No se encontraron categorías.
            </p>
          ) : filtered.map((category) => (
            <div
              key={category.id}
              className={`flex items-center gap-4 border-b border-stone-border px-3 py-4 last:border-b-0 ${
                category.status === 'inactivo' ? 'bg-stone-canvas' : ''
              }`}
            >
              <div className={`flex min-w-0 flex-1 items-center gap-4 ${category.status === 'inactivo' ? 'opacity-50' : ''}`}>
                <div className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-border bg-pure-white text-cyan-edge">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                    aria-hidden="true"
                  >
                    <path d="M3 7.5V6.25A2.25 2.25 0 0 1 5.25 4h4.5l2 2h7A2.25 2.25 0 0 1 21 8.25v9.5A2.25 2.25 0 0 1 18.75 20h-13.5A2.25 2.25 0 0 1 3 17.75z" />
                    <path d="M3 9h18" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-medium">{category.name}</h2>
                  <p className="mt-1 truncate text-xs text-warm-gray">
                    {category.description}
                  </p>
                  <p className="mt-1 text-xs text-warm-gray">
                    {category.count} documentos
                  </p>
                  <p className="mt-1 text-xs text-warm-gray">
                    Modificada: {category.modifiedAt}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <span
                  className={`mr-2 self-center rounded-full border px-3 py-1 text-xs ${
                    category.status === 'activo'
                      ? 'border-stone-border text-ink-black'
                      : 'border-stone-muted bg-pure-white text-warm-gray opacity-50'
                  }`}
                >
                  {category.status === 'activo' ? 'Activa' : 'Inactiva'}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="grid size-9 place-items-center rounded-md border border-blue-300 bg-blue-50 text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-100"
                  aria-label={`Editar ${category.name}`}
                  title="Editar"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => deactivateMutation.mutate(category)}
                  disabled={category.status === 'inactivo' || deactivateMutation.isPending}
                  className="grid size-9 shrink-0 place-items-center rounded-md border border-red-300 bg-red-50 text-red-700 text-xs transition-colors hover:border-red-400 hover:bg-red-100 disabled:opacity-40"
                  aria-label={
                    deactivateMutation.isPending && deactivateMutation.variables.id === category.id
                      ? `Inactivando ${category.name}`
                      : `Inactivar ${category.name}`
                  }
                  aria-busy={deactivateMutation.isPending && deactivateMutation.variables.id === category.id}
                  title={
                    category.status === 'inactivo'
                      ? 'La categoría ya está inactiva'
                      : deactivateMutation.isPending && deactivateMutation.variables.id === category.id
                        ? 'Inactivando…'
                        : 'Inactivar'
                  }
                >
                  {deactivateMutation.isPending && deactivateMutation.variables.id === category.id ? (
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
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={formOpen}
        title={editing ? 'Editar categoría' : 'Crear categoría'}
        onClose={closeForm}
      >
        <form onSubmit={saveCategoryForm} className="space-y-4">
          <label className="grid gap-1.5 text-sm">
            Nombre de la categoría
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-10 rounded-inputs border border-stone-muted px-3"
              placeholder="Nombre de la categoría"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            Estado
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as CategoryStatus)}
              disabled={!editing}
              className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3"
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </label>
          {editing && (
            <label className="grid gap-1.5 text-sm">
              Última modificación
              <input
                type="date"
                value={editing.modifiedAt}
                readOnly
                className="min-h-10 rounded-inputs border border-stone-muted bg-stone-canvas px-3 text-warm-gray"
              />
            </label>
          )}
          <label className="grid gap-1.5 text-sm">
            Descripción
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-24 resize-y rounded-inputs border border-stone-muted px-3 py-2"
              placeholder="Descripción de la categoría"
              required
            />
          </label>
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
              disabled={saveMutation.isPending}
              className="min-h-9 rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover disabled:opacity-50"
            >
              {saveMutation.isPending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
