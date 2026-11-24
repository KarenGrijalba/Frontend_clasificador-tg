import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { getAdminCategories, saveCategory, setCategoryActive } from '../services/clasificadorApi'
import { Modal } from '../components/ui/Modal'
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
  const queryClient = useQueryClient()
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: getAdminCategories })
  const categories = categoriesQuery.data ?? []
  const saveMutation = useMutation({
    mutationFn: async () => {
      await saveCategory({ name: name.trim(), description: description.trim() }, editing?.id)
      if (editing && editing.status !== status) {
        await setCategoryActive(editing.id, status === 'activo')
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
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

  async function changeCategoryStatus(category: ThesisCategory) {
    setError('')
    try {
      await setCategoryActive(category.id, false)
      await queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : 'No se pudo inactivar la categoría.')
    }
  }

  return (
    <section>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-warm-gray">Administración</p>
          <h1 className="mt-2 font-display text-3xl text-ink-black">Gestión de categorías</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge"
        >
          + Crear categoría
        </button>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-warm-gray">{error}</p>}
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

        <div className="mt-4 space-y-3">
          {categoriesQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-warm-gray">Cargando categorías…</p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-warm-gray">
              No se encontraron categorías.
            </p>
          ) : filtered.map((category) => (
            <div
              key={category.id}
              className={`flex items-center gap-4 border-b border-stone-border py-4 last:border-b-0 ${
                category.status === 'inactivo' ? 'bg-stone-canvas opacity-70' : ''
              }`}
            >
              <div className="grid size-11 shrink-0 place-items-center rounded-lg border border-stone-border bg-pure-white text-cyan-edge">
                ◫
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
              <div className="flex gap-1">
                <span
                  className={`mr-2 self-center rounded-full border px-3 py-1 text-xs ${
                    category.status === 'activo'
                      ? 'border-stone-border text-ink-black'
                      : 'border-stone-muted bg-stone-canvas text-warm-gray'
                  }`}
                >
                  {category.status === 'activo' ? 'Activa' : 'Inactiva'}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="grid size-9 place-items-center rounded-md border border-stone-border bg-pure-white text-warm-gray transition-colors hover:border-cyan-edge hover:text-cyan-edge"
                  aria-label={`Editar ${category.name}`}
                  title="Editar"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => void changeCategoryStatus(category)}
                  disabled={category.status === 'inactivo'}
                  className="grid size-9 place-items-center rounded-md border border-stone-border bg-pure-white text-warm-gray transition-colors hover:border-ink-black hover:text-ink-black disabled:opacity-40"
                  aria-label={`Inactivar ${category.name}`}
                  title={category.status === 'inactivo' ? 'La categoría ya está inactiva' : 'Inactivar'}
                >
                  ×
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
              className="min-h-9 rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge disabled:opacity-50"
            >
              {saveMutation.isPending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
