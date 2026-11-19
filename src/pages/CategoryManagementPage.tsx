import { useState } from 'react'
import type { FormEvent } from 'react'
import { categories as initialCategories } from '../data/documents'
import { Modal } from '../components/ui/Modal'
import type { CategoryStatus, ThesisCategory } from '../types/document'

export function CategoryManagementPage() {
  const [categories, setCategories] = useState<ThesisCategory[]>(initialCategories)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<CategoryStatus | ''>('')
  const [editing, setEditing] = useState<ThesisCategory | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<CategoryStatus>('activo')

  const filtered = categories.filter((category) =>
    `${category.name} ${category.description}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!statusFilter || category.status === statusFilter),
  )

  function openCreate() {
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
    setEditing(category)
    setFormOpen(true)
    setName(category.name)
    setDescription(category.description)
    setStatus(category.status)
  }

  function saveCategory(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    const modifiedAt = new Date().toISOString().slice(0, 10)
    if (editing) {
      setCategories((current) =>
        current.map((category) =>
          category.id === editing.id
            ? {
                ...category,
                name: name.trim(),
                description: description.trim(),
                status,
                modifiedAt,
              }
            : category,
        ),
      )
    } else {
      setCategories((current) => [
        ...current,
        {
          id: `categoria-${Date.now()}`,
          name: name.trim(),
          description: description.trim(),
          count: 0,
          status,
          modifiedAt,
        },
      ])
    }
    closeForm()
  }

  function deactivateCategory(id: string) {
    const modifiedAt = new Date().toISOString().slice(0, 10)
    setCategories((current) =>
      current.map((category) =>
        category.id === id && category.status !== 'inactivo'
          ? { ...category, status: 'inactivo', modifiedAt }
          : category,
      ),
    )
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
          className="inline-flex min-h-10 items-center rounded-full bg-soot px-4 text-sm text-pure-white"
        >
          + Crear categoría
        </button>
      </div>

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
          {filtered.length === 0 ? (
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
              <div className="grid size-11 shrink-0 place-items-center rounded-md border border-stone-border">
                □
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
                  className="grid size-9 place-items-center rounded-md border border-stone-border"
                  aria-label={`Editar ${category.name}`}
                  title="Editar"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => deactivateCategory(category.id)}
                  disabled={category.status === 'inactivo'}
                  className="grid size-9 place-items-center rounded-md border border-stone-border disabled:opacity-40"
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
        <form onSubmit={saveCategory} className="space-y-4">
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
            />
          </label>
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
              className="min-h-9 rounded-full bg-cyan-signal px-4 text-sm text-pure-white"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
