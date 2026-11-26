import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import type { FormEvent } from 'react'
import {
  assignDocumentCategory,
  getAdminCategories,
  getAdminDocuments,
  getDocumentPrediction,
  reprocessDocument,
  saveDocument,
  setDocumentActive,
} from '../services/clasificadorApi'
import type { ThesisDocument } from '../types/document'
import { Modal } from '../components/ui/Modal'
import { PageHero } from '../components/ui/PageHero'
import { Toast } from '../components/ui/Toast'
import { formatDateForDisplay, toDateInputValue } from '../utils/date'

const DOCUMENTS_PER_PAGE = 20

export function AdminDocumentsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [state, setState] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<ThesisDocument | null>(null)
  const [form, setForm] = useState<ThesisDocument | null>(null)
  const [predictionDocument, setPredictionDocument] = useState<ThesisDocument | null>(null)
  const [categoryToAssign, setCategoryToAssign] = useState('')
  const [predictionActionError, setPredictionActionError] = useState('')
  const [predictionActionMessage, setPredictionActionMessage] = useState('')
  const [operationError, setOperationError] = useState('')
  const [operationMessage, setOperationMessage] = useState('')
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  async function invalidateDocumentData(code?: string) {
    const invalidations = [
      queryClient.invalidateQueries({ queryKey: ['admin-documents'], refetchType: 'all' }),
      queryClient.invalidateQueries({ queryKey: ['admin-categories'], refetchType: 'all' }),
      queryClient.invalidateQueries({ queryKey: ['categories'], refetchType: 'all' }),
      queryClient.invalidateQueries({ queryKey: ['documents'], refetchType: 'all' }),
    ]
    if (code) {
      invalidations.push(
        queryClient.invalidateQueries({ queryKey: ['document', code], refetchType: 'all' }),
      )
    }
    await Promise.all(invalidations)
  }

  const documentsQuery = useQuery({
    queryKey: ['admin-documents', query, category, state, page],
    queryFn: () => getAdminDocuments(query, category, state, page, DOCUMENTS_PER_PAGE),
  })
  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: getAdminCategories,
  })
  const predictionQuery = useQuery({
    queryKey: ['document-prediction', predictionDocument?.code],
    queryFn: () => getDocumentPrediction(predictionDocument?.code ?? ''),
    enabled: Boolean(predictionDocument?.code),
  })
  const documents = documentsQuery.data?.documents ?? []
  const totalDocuments = documentsQuery.data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(totalDocuments / DOCUMENTS_PER_PAGE))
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
    onSettled: () => invalidateDocumentData(),
  })
  const deactivateMutation = useMutation({
    mutationFn: (document: ThesisDocument) => setDocumentActive(document.code, false),
    onMutate: () => {
      setOperationError('')
      setOperationMessage('')
    },
    onSuccess: async (_result, document) => {
      await invalidateDocumentData(document.code)
      setOperationMessage(`El documento ${document.code} se inactivó correctamente.`)
    },
    onError: (deactivationError) => {
      setOperationError(
        deactivationError instanceof Error
          ? deactivationError.message
          : 'No se pudo inactivar el documento.',
      )
    },
  })
  const reprocessMutation = useMutation({
    mutationFn: reprocessDocument,
    onSuccess: async (_result, code) => {
      setOperationMessage(`El documento ${code} se reprocesó correctamente.`)
      await invalidateDocumentData(code)
      await queryClient.invalidateQueries({ queryKey: ['document-prediction', code] })
    },
    onError: (reprocessError) => {
      setOperationError(
        reprocessError instanceof Error
          ? reprocessError.message
          : 'No se pudo reprocesar el documento.',
      )
    },
  })
  const assignCategoryMutation = useMutation({
    mutationFn: ({ code, categoryId }: { code: string; categoryId: string }) =>
      assignDocumentCategory(code, categoryId),
    onSuccess: async (document) => {
      setPredictionDocument(document)
      setPredictionActionMessage('La categoría real se asignó correctamente.')
      await invalidateDocumentData(document.code)
    },
  })

  function openEdit(document: ThesisDocument) {
    setError('')
    setEditing(document)
    setForm({ ...document })
  }

  function openPrediction(document: ThesisDocument) {
    setPredictionDocument(document)
    setCategoryToAssign(document.categoryId)
    setPredictionActionError('')
    setPredictionActionMessage('')
  }

  function closePrediction() {
    setPredictionDocument(null)
    setCategoryToAssign('')
    setPredictionActionError('')
    setPredictionActionMessage('')
  }

  function closeEdit() {
    setEditing(null)
    setForm(null)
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

  async function assignRealCategory(event: FormEvent) {
    event.preventDefault()
    if (!predictionDocument) return
    setPredictionActionError('')
    setPredictionActionMessage('')
    try {
      await assignCategoryMutation.mutateAsync({
        code: predictionDocument.code,
        categoryId: categoryToAssign,
      })
    } catch (assignmentError) {
      setPredictionActionError(
        assignmentError instanceof Error
          ? assignmentError.message
          : 'No se pudo asignar la categoría real.',
      )
    }
  }

  function requestReprocessing(document: ThesisDocument) {
    if (!window.confirm(`¿Deseas reprocesar el documento ${document.code}?`)) return
    setOperationError('')
    setOperationMessage('')
    reprocessMutation.mutate(document.code)
  }

  function updateForm<K extends keyof ThesisDocument>(key: K, value: ThesisDocument[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current))
  }

  return (
    <section className="mx-auto w-full max-w-6xl">
      <PageHero
        eyebrow="Administración · Biblioteca"
        title="Gestión de documentos"
        description="Busca, revisa y administra los trabajos de grado de la plataforma."
      />

      {error && <p role="alert" className="mb-4 text-sm text-warm-gray">{error}</p>}
      {operationError ? (
        <Toast message={operationError} variant="error" onDismiss={() => setOperationError('')} />
      ) : operationMessage ? (
        <Toast message={operationMessage} variant="success" onDismiss={() => setOperationMessage('')} />
      ) : null}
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
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          className="min-h-10 w-full rounded-inputs border border-stone-muted px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
          placeholder="Buscar..."
          aria-label="Buscar documentos"
        />

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              setPage(1)
            }}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
          >
            <option value="">Todas las categorías</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select
            value={state}
            onChange={(event) => {
              setState(event.target.value)
              setPage(1)
            }}
            className="min-h-10 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[960px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[11%]" />
              <col className="w-[24%]" />
              <col className="w-[19%]" />
              <col className="w-[7%]" />
              <col className="w-[12%]" />
              <col className="w-[10%]" />
              <col className="w-[17%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-stone-border text-xs text-warm-gray">
                <th className="px-2 py-3 font-medium">Código</th>
                <th className="px-2 py-3 font-medium">Nombre</th>
                <th className="px-2 py-3 font-medium">Categoría real / predicha</th>
                <th className="px-2 py-3 font-medium">Estado</th>
                <th className="px-2 py-3 font-medium">Estado de procesamiento</th>
                <th className="px-2 py-3 font-medium">Última modificación</th>
                <th className="whitespace-nowrap px-2 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {documentsQuery.isLoading ? (
                <tr><td colSpan={7} className="p-6 text-center text-sm text-warm-gray">Cargando documentos…</td></tr>
              ) : documents.length === 0 ? (
                <tr><td colSpan={7} className="p-6 text-center text-sm text-warm-gray">No se encontraron documentos.</td></tr>
              ) : documents.map((document) => (
                <tr
                  key={document.id}
                  className={`border-b border-stone-border last:border-b-0 ${
                    document.status === 'inactivo' ? 'bg-stone-canvas' : ''
                  }`}
                >
                  <td className={`break-all px-2 py-4 text-xs text-warm-gray ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>{document.code}</td>
                  <td className={`whitespace-normal break-words px-2 py-4 font-medium ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>{document.title}</td>
                  <td className={`whitespace-normal break-words px-2 py-4 ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>
                    <p>{document.category}</p>
                    <p className="mt-1 text-xs text-warm-gray">
                      Predicción: {document.predictedCategory ?? 'Sin predicción'}
                    </p>
                  </td>
                  <td className={`break-words px-2 py-4 capitalize ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>{document.status}</td>
                  <td className={`break-words px-2 py-4 text-warm-gray ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>{document.processingState}</td>
                  <td className={`whitespace-nowrap px-2 py-4 text-warm-gray ${document.status === 'inactivo' ? 'opacity-50' : ''}`}>{document.modifiedAt}</td>
                  <td className="px-2 py-4">
                    <div className="flex flex-wrap justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={() => openPrediction(document)}
                        disabled={!document.predictedCategory}
                        className="grid size-7 shrink-0 place-items-center rounded-md border border-cyan-signal/40 bg-cyan-signal/10 text-cyan-edge text-xs transition-colors hover:border-cyan-signal hover:bg-cyan-signal/20 disabled:opacity-40"
                        aria-label={`Ver predicción de ${document.title}`}
                        title={document.predictedCategory ? 'Ver predicción' : 'El documento aún no tiene predicción'}
                      >
                        ◒
                      </button>
                      <button
                        type="button"
                        onClick={() => requestReprocessing(document)}
                        disabled={
                          document.status === 'inactivo'
                          || document.processingState === 'Pendiente de procesamiento'
                          || document.processingState === 'Validando'
                          || document.processingState === 'Extrayendo texto'
                          || document.processingState === 'Clasificando'
                          || document.processingState === 'Generando representación'
                          || reprocessMutation.isPending
                        }
                        className="grid size-7 shrink-0 place-items-center rounded-md border border-amber-300 bg-amber-50 text-amber-700 text-xs transition-colors hover:border-amber-400 hover:bg-amber-100 disabled:opacity-40"
                        aria-label={`Reprocesar ${document.title}`}
                        title={document.status === 'inactivo' ? 'Reactiva el documento para reprocesarlo' : 'Reprocesar'}
                      >
                        {reprocessMutation.isPending ? '…' : '↻'}
                      </button>
                      {document.status === 'activo' && (
                        <Link
                          to={`/admin/documentos/${document.id}`}
                          className="grid size-7 shrink-0 place-items-center rounded-md border border-cyan-signal/40 bg-cyan-signal/10 text-cyan-edge text-xs transition-colors hover:border-cyan-signal hover:bg-cyan-signal/20"
                          aria-label={`Ver documento ${document.title}`}
                          title="Ver documento"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-4"
                          >
                            <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                            <circle cx="12" cy="12" r="2.5" />
                          </svg>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(document)}
                        className="grid size-7 shrink-0 place-items-center rounded-md border border-blue-300 bg-blue-50 text-blue-700 text-xs transition-colors hover:border-blue-400 hover:bg-blue-100"
                        aria-label={`Editar ${document.title}`}
                        title="Editar"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={() => deactivateMutation.mutate(document)}
                        disabled={document.status === 'inactivo' || deactivateMutation.isPending}
                        className="grid size-7 shrink-0 place-items-center rounded-md border border-red-300 bg-red-50 text-red-700 text-xs transition-colors hover:border-red-400 hover:bg-red-100 disabled:opacity-40"
                        aria-label={
                          deactivateMutation.isPending && deactivateMutation.variables.code === document.code
                            ? `Inactivando ${document.title}`
                            : `Inactivar ${document.title}`
                        }
                        aria-busy={deactivateMutation.isPending && deactivateMutation.variables.code === document.code}
                        title={
                          document.status === 'inactivo'
                            ? 'El documento ya está inactivo'
                            : deactivateMutation.isPending && deactivateMutation.variables.code === document.code
                              ? 'Inactivando…'
                              : 'Inactivar'
                        }
                      >
                        {deactivateMutation.isPending && deactivateMutation.variables.code === document.code ? (
                          <>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              className="size-3.5 animate-spin"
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
          <div className="flex flex-col gap-3 border-t border-stone-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-warm-gray">
              {totalDocuments === 0
                ? 'Sin documentos'
                : `Mostrando ${(page - 1) * DOCUMENTS_PER_PAGE + 1}–${Math.min(
                    page * DOCUMENTS_PER_PAGE,
                    totalDocuments,
                  )} de ${totalDocuments}`}
            </p>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || documentsQuery.isFetching}
                className="min-h-9 rounded-full border border-stone-border px-4 text-sm disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="text-sm text-warm-gray">
                Página {page} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || documentsQuery.isFetching}
                className="min-h-9 rounded-full border border-stone-border px-4 text-sm disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={form !== null}
        title={`Editar documento${editing ? `: ${editing.code}` : ''}`}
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
              Fecha de carga
              <input
                type="date"
                value={toDateInputValue(form.uploadedAt)}
                readOnly
                className="min-h-10 rounded-inputs border border-stone-border bg-stone-canvas px-3 text-warm-gray"
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              Nombre del documento
              <input
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                className="min-h-10 rounded-inputs border border-stone-muted px-3"
                required
              />
            </label>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <label className="grid min-w-0 gap-1.5 text-sm">
                Autor
                <input
                  value={form.author}
                  onChange={(event) => updateForm('author', event.target.value)}
                  className="min-h-10 rounded-inputs border border-stone-muted px-3"
                />
              </label>
              <label className="grid min-w-0 gap-1.5 text-sm">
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
                  className="min-h-10 w-full min-w-0 max-w-full truncate rounded-inputs border border-stone-muted bg-pure-white px-3"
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
                onChange={(event) => updateForm('summary', event.target.value)}
                className="min-h-32 resize-y rounded-inputs border border-stone-muted px-3 py-2"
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
                className="min-h-9 rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover disabled:opacity-50"
              >
                {mutation.isPending ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={predictionDocument !== null}
        title={`Predicción: ${predictionDocument?.code ?? ''}`}
        onClose={closePrediction}
      >
        {predictionQuery.isLoading ? (
          <p className="text-sm text-warm-gray">Cargando predicción…</p>
        ) : predictionQuery.error ? (
          <p role="alert" className="text-sm text-warm-gray">
            {predictionQuery.error instanceof Error
              ? predictionQuery.error.message
              : 'No se pudo cargar la predicción.'}
          </p>
        ) : predictionQuery.data ? (
          <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
            <div className="rounded-inputs bg-stone-canvas p-4">
              <p className="text-xs text-warm-gray">Categoría</p>
              <p className="mt-1 font-medium text-ink-black">{predictionQuery.data.predictedCategory}</p>
              <p className="mt-2 text-sm text-warm-gray">
                Confianza: {(predictionQuery.data.confidence * 100).toFixed(1)}%
                {predictionQuery.data.reviewSuggested && (
                  <span className="ml-2 font-medium text-cyan-edge">Requiere revisión</span>
                )}
              </p>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-warm-gray">Umbral de revisión</dt>
                <dd className="mt-1">{(predictionQuery.data.reviewThreshold * 100).toFixed(1)}%</dd>
              </div>
              <div>
                <dt className="text-xs text-warm-gray">Fecha de clasificación</dt>
                <dd className="mt-1">{new Date(predictionQuery.data.classifiedAt).toLocaleString()}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-warm-gray">Modelo</dt>
                <dd className="mt-1">{predictionQuery.data.model}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-sm font-medium">Probabilidad por categoría</h3>
              <ul className="mt-2 divide-y divide-stone-border rounded-inputs border border-stone-border">
                {Object.entries(predictionQuery.data.probabilities)
                  .sort(([, first], [, second]) => second - first)
                  .map(([name, probability]) => (
                    <li key={name} className="flex justify-between gap-4 px-3 py-2 text-sm">
                      <span>{name}</span>
                      <span className="font-medium">{(probability * 100).toFixed(1)}%</span>
                    </li>
                  ))}
              </ul>
            </div>

            <details className="text-sm">
              <summary className="cursor-pointer text-warm-gray">Parámetros del modelo</summary>
              <pre className="mt-2 overflow-x-auto rounded-inputs bg-stone-canvas p-3 text-xs">
                {JSON.stringify(predictionQuery.data.modelParameters, null, 2)}
              </pre>
              {predictionQuery.data.artifactHash && (
                <p className="mt-2 break-all text-xs text-warm-gray">
                  Hash del artefacto: {predictionQuery.data.artifactHash}
                </p>
              )}
            </details>

            <form onSubmit={assignRealCategory} className="space-y-3 border-t border-stone-border pt-4">
              <div>
                <h3 className="text-sm font-medium">Asignar categoría real</h3>
                <p className="mt-1 text-sm text-warm-gray">
                  ¿Deseas asignar una categoría real a este documento?
                </p>
                <p className="mt-1 text-xs text-warm-gray">
                  Categoría actual: {predictionDocument?.category ?? 'Sin categoría'}. La predicción se conservará.
                  {predictionDocument?.status === 'inactivo' && ' Reactiva el documento para asignar una categoría.'}
                </p>
              </div>
              <select
                value={categoryToAssign}
                onChange={(event) => setCategoryToAssign(event.target.value)}
                disabled={predictionDocument?.status === 'inactivo'}
                className="min-h-10 w-full rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm"
              >
                <option value="">Sin categoría</option>
                {categories
                  .filter((item) => item.status === 'activo')
                  .map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {predictionActionError && (
                <p role="alert" className="text-sm text-warm-gray">{predictionActionError}</p>
              )}
              {predictionActionMessage && (
                <p role="status" className="text-sm text-cyan-edge">{predictionActionMessage}</p>
              )}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={
                    assignCategoryMutation.isPending
                    || predictionDocument?.status === 'inactivo'
                    || categoryToAssign === (predictionDocument?.categoryId ?? '')
                  }
                  className="min-h-9 rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover disabled:opacity-50"
                >
                  {assignCategoryMutation.isPending ? 'Guardando…' : 'Asignar categoría real'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <p className="text-sm text-warm-gray">No hay una predicción disponible para este documento.</p>
        )}
      </Modal>
    </section>
  )
}
