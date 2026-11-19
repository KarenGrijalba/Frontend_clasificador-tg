import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import type { FormEvent } from 'react'
import { getAdminCategories, getAdminDocuments, saveDocument, setDocumentActive } from '../services/clasificadorApi'
import type { ThesisDocument } from '../types/document'
import { Modal } from '../components/ui/Modal'

export function AdminDocumentsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [state, setState] = useState('')
  const [editing, setEditing] = useState<ThesisDocument | null>(null)
  const [form, setForm] = useState<ThesisDocument | null>(null)
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  const documentsQuery = useQuery({
    queryKey: ['admin-documents', query, category, state],
    queryFn: () => getAdminDocuments(query, category, state),
  })
  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: getAdminCategories,
  })
  const documents = documentsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const mutation = useMutation({
    mutationFn: async (document: ThesisDocument) => {
      if (editing?.status === 'inactivo') {
        if (document.status === 'inactivo') {
          throw new Error('Reactiva el documento antes de editar sus datos.')
        }
        await setDocumentActive(document.code, true)
      }
      await saveDocument(document)
      if (editing?.status === 'activo' && document.status === 'inactivo') {
        await setDocumentActive(document.code, false)
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-documents'] }),
  })

  function openEdit(document: ThesisDocument) {
    setError('')
    setEditing(document)
    setForm({ ...document })
  }

  function closeEdit() {
    setEditing(null)
    setForm(null)
  }

  async function deactivateDocument(document: ThesisDocument) {
    setError('')
    try {
      await setDocumentActive(document.code, false)
      await queryClient.invalidateQueries({ queryKey: ['admin-documents'] })
    } catch (deactivationError) {
      setError(deactivationError instanceof Error ? deactivationError.message : 'No se pudo inactivar el documento.')
    }
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault()
    if (!editing || !form) return
    setError('')
    try {
      await mutation.mutateAsync(form)
      closeEdit()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el documento.')
    }
  }

  function updateForm<K extends keyof ThesisDocument>(key: K, value: ThesisDocument[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current))
  }

  return (
    <section>
      <div className="mb-6">
        <p className="text-sm text-warm-gray">Administración</p>
        <h1 className="mt-2 font-display text-3xl text-ink-black">Documentos</h1>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-warm-gray">{error}</p>}
      {(documentsQuery.error || categoriesQuery.error) && (
        <p role="alert" className="mb-4 text-sm text-warm-gray">
          {(documentsQuery.error ?? categoriesQuery.error) instanceof Error
            ? (documentsQuery.error ?? categoriesQuery.error)?.message
            : 'No se pudieron cargar los datos.'}
        </p>
      )}
      <div className="rounded-cards border border-stone-border bg-pure-white p-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-10 w-full rounded-inputs border border-stone-muted px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
          placeholder="Buscar..."
          aria-label="Buscar documentos"
        />

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
          >
            <option value="">Todas las categorías</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select
            value={state}
            onChange={(event) => setState(event.target.value)}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-border text-xs text-warm-gray">
                <th className="px-3 py-3 font-medium">Código</th>
                <th className="px-3 py-3 font-medium">Nombre</th>
                <th className="px-3 py-3 font-medium">Categoría</th>
                <th className="px-3 py-3 font-medium">Estado</th>
                <th className="px-3 py-3 font-medium">Estado de procesamiento</th>
                <th className="px-3 py-3 font-medium">Última modificación</th>
                <th className="px-3 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {documentsQuery.isLoading ? (
                <tr><td colSpan={7} className="p-6 text-center text-sm text-warm-gray">Cargando documentos…</td></tr>
              ) : documents.map((document) => (
                <tr
                  key={document.id}
                  className={`border-b border-stone-border last:border-b-0 ${
                    document.status === 'inactivo' ? 'bg-stone-canvas opacity-70' : ''
                  }`}
                >
                  <td className="px-3 py-4 text-xs text-warm-gray">{document.code}</td>
                  <td className="max-w-[280px] px-3 py-4 font-medium">{document.title}</td>
                  <td className="px-3 py-4 text-warm-gray">{document.category}</td>
                  <td className="px-3 py-4 capitalize">{document.status}</td>
                  <td className="px-3 py-4 text-warm-gray">{document.processingState}</td>
                  <td className="px-3 py-4 text-warm-gray">{document.modifiedAt}</td>
                  <td className="px-3 py-4">
                    <div className="flex justify-end gap-1">
                      {document.status === 'activo' && (
                        <Link
                          to={`/admin/documentos/${document.id}`}
                          className="grid size-8 place-items-center rounded-md border border-stone-border text-xs hover:bg-stone-canvas"
                          aria-label={`Ver detalles de ${document.title}`}
                          title="Ver detalles"
                        >
                          ◉
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(document)}
                        className="grid size-8 place-items-center rounded-md border border-stone-border text-xs hover:bg-stone-canvas"
                        aria-label={`Editar ${document.title}`}
                        title="Editar"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={() => void deactivateDocument(document)}
                        disabled={document.status === 'inactivo'}
                        className="grid size-8 place-items-center rounded-md border border-stone-border text-xs hover:bg-stone-canvas disabled:opacity-40"
                        aria-label={`Inactivar ${document.title}`}
                        title={document.status === 'inactivo' ? 'El documento ya está inactivo' : 'Inactivar'}
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={form !== null}
        title={`Editar documento${editing ? `: ${editing.title}` : ''}`}
        onClose={closeEdit}
      >
        {form && (
          <form onSubmit={saveEdit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="grid gap-1.5 text-sm">
                Código
                <input
                  value={form.code}
                  readOnly
                  className="min-h-10 rounded-inputs border border-stone-border bg-stone-canvas px-3 text-warm-gray"
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                Estado
                <select
                  value={form.status}
                  onChange={(event) => updateForm('status', event.target.value as ThesisDocument['status'])}
                  className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3"
                >
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </label>
              <label className="grid gap-1.5 text-sm">
                Última modificación
                <input
                  type="date"
                  value={form.modifiedAt}
                  readOnly
                  className="min-h-10 rounded-inputs border border-stone-muted bg-stone-canvas px-3 text-warm-gray"
                />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm">
              Nombre del documento
              <input
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
                required
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                Autor
                <input
                  value={form.author}
                  onChange={(event) => updateForm('author', event.target.value)}
                  className="min-h-10 rounded-inputs border border-stone-muted px-3"
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                Categoría
                <select
                  value={form.categoryId}
                  onChange={(event) => {
                    const selected = categories.find((item) => item.id === event.target.value)
                    setForm((current) =>
                      current
                        ? {
                            ...current,
                            categoryId: selected?.id ?? '',
                            category: selected?.name ?? 'Sin categoría',
                          }
                        : current,
                    )
                  }}
                  className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3"
                >
                  <option value="">Sin categoría</option>
                  {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                Año de publicación
                <input
                  type="number"
                  value={form.publishedYear}
                  onChange={(event) => updateForm('publishedYear', Number(event.target.value))}
                  className="min-h-10 rounded-inputs border border-stone-muted px-3"
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                Páginas
                <input
                  type="number"
                  min="1"
                  value={form.pages}
                  readOnly
                  className="min-h-10 rounded-inputs border border-stone-border bg-stone-canvas px-3 text-warm-gray"
                />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm">
              Palabras clave (separadas por coma)
              <input
                value={form.keywords.join(', ')}
                onChange={(event) =>
                  updateForm(
                    'keywords',
                    event.target.value.split(',').map((keyword) => keyword.trim()).filter(Boolean),
                  )
                }
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              Resumen
              <textarea
                value={form.summary}
                readOnly
                className="min-h-20 resize-y rounded-inputs border border-stone-border bg-stone-canvas px-3 py-2 text-warm-gray"
              />
            </label>
            {error && <p role="alert" className="text-sm text-warm-gray">{error}</p>}
            <div className="flex justify-end gap-2 border-t border-stone-border pt-4">
              <button
                type="button"
                onClick={closeEdit}
                className="min-h-9 rounded-full border border-stone-border px-4 text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="min-h-9 rounded-full bg-cyan-signal px-4 text-sm text-pure-white"
              >
                {mutation.isPending ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  )
}
