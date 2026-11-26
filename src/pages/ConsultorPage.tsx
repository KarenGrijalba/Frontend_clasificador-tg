import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { DocumentIcon } from '../components/ui/DocumentIcon'
import { getCategories, searchDocuments } from '../services/clasificadorApi'

export function ConsultorPage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const isAdminView = user?.role === 'administrador' || location.pathname.startsWith('/admin/')
  const search = query.trim()
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const documentsQuery = useQuery({
    queryKey: ['documents', search],
    queryFn: () => searchDocuments(search),
    enabled: Boolean(search),
  })
  const matchingCategories = (categoriesQuery.data ?? []).filter((category) =>
    `${category.name} ${category.description}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  )
  const matchingDocuments = documentsQuery.data ?? []

  function getCategoryAbbreviation(name: string) {
    const acronym = name.match(/\(([A-Z]{2,5})\)/)?.[1]
    if (acronym) return acronym

    return name
      .replace(/\([^)]*\)/g, '')
      .split(/\s+/)
      .filter((word) =>
        !['a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'los', 'para', 'por', 'y']
          .includes(word.toLowerCase().replace(/[.,;:]/g, '')),
      )
      .map((word) => word[0])
      .join('')
      .toUpperCase()
  }

  return (
    <section className="mx-auto w-full max-w-6xl py-5 sm:py-10">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-10 text-white shadow-2xl shadow-blue-900/15 sm:px-10 sm:py-14">
        <div className="absolute -right-10 -top-20 -z-10 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="absolute -bottom-36 left-1/3 -z-10 size-72 rounded-full bg-indigo-300/20 blur-3xl" />
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-100">
          <span className="size-1.5 rounded-full bg-cyan-300" />
          Biblioteca académica
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Ideas que inspiran.
          <span className="mt-1 block text-blue-200">Conocimiento que conecta.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-6 text-blue-50/90 sm:text-base">
          Consulta trabajos de grado por categorías temáticas o encuentra documentos mediante búsquedas por título, autor y palabras clave.
        </p>

        <label className="mt-8 flex min-h-14 items-center gap-3 rounded-2xl border border-white/70 bg-white p-2 pl-4 text-slate-400 shadow-xl shadow-blue-950/20 transition focus-within:ring-4 focus-within:ring-cyan-300/30">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 shrink-0 text-blue-600" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 sm:text-base"
            placeholder="¿Qué te gustaría descubrir?"
            aria-label="Buscar trabajos de grado"
          />
        </label>
      </div>

      <div className="mt-10 space-y-10">
        {(categoriesQuery.error || documentsQuery.error) && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {(categoriesQuery.error ?? documentsQuery.error) instanceof Error
              ? (categoriesQuery.error ?? documentsQuery.error)?.message
              : 'No se pudieron cargar los datos.'}
          </p>
        )}
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Descubre por tema</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {search ? 'Categorías' : 'Explora categorías'}
              </h2>
            </div>
            {!search && (
              <span className="hidden text-sm font-medium text-slate-500 sm:block">
                {categoriesQuery.data?.length ?? 0} áreas de investigación
              </span>
            )}
          </div>
          {categoriesQuery.isLoading ? (
            <p className="text-sm text-slate-500">Cargando categorías…</p>
          ) : matchingCategories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {matchingCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() =>
                    navigate(
                      `${isAdminView ? '/admin/explorar/categorias' : '/categorias'}/${category.id}`,
                    )
                  }
                  className="group relative flex h-[290px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-md shadow-slate-900/[0.035] transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:bg-gradient-to-br hover:from-white hover:to-blue-50 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:h-[300px]"
                >
                  <svg
                    viewBox="0 0 120 90"
                    fill="currentColor"
                    className="pointer-events-none absolute -bottom-12 -right-5 z-0 w-48 text-blue-100/80 transition-all duration-300 group-hover:-translate-y-1 group-hover:text-blue-200"
                    aria-hidden="true"
                  >
                    <path d="M6 22a9 9 0 0 1 9-9h24l12 12h48a9 9 0 0 1 9 9v35a9 9 0 0 1-9 9H15a9 9 0 0 1-9-9z" />
                  </svg>
                  <span className="relative z-10 flex min-h-12 items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-600 px-1 text-base font-extrabold text-white shadow-lg shadow-blue-600/25 transition-transform duration-200 group-hover:scale-105">
                      {getCategoryAbbreviation(category.name)}
                    </span>
                    <span className="line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight text-slate-900 sm:text-xl">
                      {category.name}
                    </span>
                  </span>
                  <span className="relative z-10 mt-5 line-clamp-4 min-h-24 text-sm leading-6 text-slate-500">
                    {category.description}
                  </span>
                  <span className="relative z-10 mt-auto inline-flex w-fit items-center gap-1.5 rounded-md bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 transition-colors group-hover:bg-blue-100">
                    <DocumentIcon className="size-3.5" />
                    {category.count} documentos
                  </span>
                </button>
              ))}
            </div>
          ) : (
            search && (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
                No se encontraron categorías para “{query}”.
              </p>
            )
          )}
        </section>

        {search && (
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Coincidencias</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Documentos
              </h2>
            </div>
            {documentsQuery.isLoading ? (
              <p className="text-sm text-slate-500">Buscando documentos…</p>
            ) : matchingDocuments.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {matchingDocuments.map((document) => (
                  <button
                    key={document.code}
                    type="button"
                    onClick={() =>
                      navigate(
                        `${isAdminView ? '/admin/explorar/documentos' : '/documentos'}/${document.id}`,
                      )
                    }
                    className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm shadow-slate-900/[0.025] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-lg hover:shadow-blue-900/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      <DocumentIcon className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-800">
                        {document.title}
                      </span>
                      <span className="mt-2 block truncate text-xs font-medium text-slate-500 sm:text-sm">
                        {document.author} · {document.categoryIsPredicted ? 'Predicción: ' : ''}{document.category} · {document.publishedYear}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
                No se encontraron documentos para “{query}”.
              </p>
            )}
          </section>
        )}
      </div>
    </section>
  )
}
