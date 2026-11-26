import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { DocumentIcon } from '../components/ui/DocumentIcon'
import { getCategories, searchDocuments } from '../services/clasificadorApi'

export function CategoriesPage() {
  const { id } = useParams()
  const [query, setQuery] = useState('')
  const location = useLocation()
  const { user } = useAuth()
  const isAdminView = user?.role === 'administrador' || location.pathname.startsWith('/admin/')
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const category = categoriesQuery.data?.find((item) => item.id === id)
  const documentsQuery = useQuery({
    queryKey: ['documents', 'category', id],
    queryFn: () => searchDocuments('', id),
    enabled: Boolean(id && category),
  })
  const categoryDocuments = documentsQuery.data ?? []
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredDocuments = categoryDocuments.filter((document) =>
    `${document.title} ${document.author} ${document.code} ${document.keywords.join(' ')}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  )

  if (categoriesQuery.isLoading) {
    return <p className="py-8 text-sm text-warm-gray">Cargando categoría…</p>
  }

  if (categoriesQuery.error || !category) {
    return (
      <section className="mx-auto w-full max-w-6xl">
        <Link to={isAdminView ? '/admin/explorar' : '/explorar'} className="text-sm font-bold text-blue-700 hover:text-blue-900">
          ← Volver a explorar
        </Link>
        <p role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {categoriesQuery.error instanceof Error
            ? categoriesQuery.error.message
            : 'No se encontró esta categoría.'}
        </p>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-6xl">
      <Link
        to={isAdminView ? '/admin/explorar' : '/explorar'}
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 text-sm font-bold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
          <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Volver a explorar
      </Link>

      <div className="relative isolate mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-9">
        <div className="absolute -right-10 -top-20 -z-10 size-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-100">
          <span className="size-1.5 rounded-full bg-cyan-300" />
          Colección temática
        </p>
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {category.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-50/90 sm:text-base">
              {category.description}
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur">
            <DocumentIcon className="size-5" />
            {category.count} documentos
          </span>
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Dentro de esta categoría</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Explora trabajos de grado
            </h2>
          </div>
          <label className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 text-slate-400 shadow-sm transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100 sm:max-w-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 shrink-0 text-blue-600" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
              placeholder="Buscar en la categoría"
              aria-label={`Buscar documentos en ${category.name}`}
            />
          </label>
        </div>

        {documentsQuery.error ? (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {documentsQuery.error instanceof Error ? documentsQuery.error.message : 'No se pudieron cargar los documentos.'}
          </p>
        ) : documentsQuery.isLoading ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Cargando documentos…</p>
        ) : filteredDocuments.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredDocuments.map((document) => (
            <Link
              key={document.id}
              to={`${isAdminView ? '/admin/explorar/documentos' : '/documentos'}/${document.id}`}
              className="group flex min-h-36 items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md shadow-slate-900/[0.035] transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50/60 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:p-6"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700 transition-all duration-200 group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-600/25">
                <DocumentIcon className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-blue-800 sm:text-lg">
                  {document.title}
                </span>
                <span className="mt-2 block text-sm font-medium text-slate-500">
                  {document.author || 'Autor no disponible'}
                </span>
                <span className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {document.code}
                  </span>
                  {document.publishedYear > 0 && (
                    <span className="text-xs font-medium text-slate-500">{document.publishedYear}</span>
                  )}
                </span>
              </span>
            </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm" role="status">
            {categoryDocuments.length === 0
              ? 'No hay documentos registrados en esta categoría.'
              : `No se encontraron documentos que coincidan con “${query}”.`}
          </p>
        )}
      </section>
    </section>
  )
}
