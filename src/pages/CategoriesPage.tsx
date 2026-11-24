import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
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
      <section>
        <Link to={isAdminView ? '/admin/explorar' : '/explorar'} className="text-sm text-cyan-edge">
          ← Volver a explorar
        </Link>
        <p role="alert" className="mt-6 text-sm text-warm-gray">
          {categoriesQuery.error instanceof Error
            ? categoriesQuery.error.message
            : 'No se encontró esta categoría.'}
        </p>
      </section>
    )
  }

  return (
    <section>
      <Link
        to={isAdminView ? '/admin/explorar' : '/explorar'}
        className="inline-flex min-h-9 items-center rounded-full border border-stone-border bg-pure-white px-4 text-sm text-warm-gray hover:text-ink-black"
      >
        ← Volver
      </Link>

      <div className="mt-6">
        <p className="text-sm text-warm-gray">Categoría</p>
        <h1 className="mt-2 font-display text-3xl text-ink-black">{category.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-warm-gray">
          {category.description}
        </p>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium">Documentos de esta categoría</h2>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mb-4 min-h-10 w-full rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
          placeholder="Buscar por título, autor, código o palabra clave"
          aria-label={`Buscar documentos en ${category.name}`}
        />

        {documentsQuery.error ? (
          <p role="alert" className="text-sm text-warm-gray">
            {documentsQuery.error instanceof Error ? documentsQuery.error.message : 'No se pudieron cargar los documentos.'}
          </p>
        ) : documentsQuery.isLoading ? (
          <p className="text-sm text-warm-gray">Cargando documentos…</p>
        ) : filteredDocuments.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredDocuments.map((document) => (
            <Link
              key={document.id}
              to={`${isAdminView ? '/admin/explorar/documentos' : '/documentos'}/${document.id}`}
              className="min-h-28 rounded-cards border border-stone-border bg-pure-white p-6 transition-colors hover:border-cyan-edge hover:bg-sky-wash/35"
            >
              <h2 className="text-sm font-normal text-ink-black">{document.title}</h2>
              <p className="mt-2 text-xs text-warm-gray">
                {document.author} · {document.publishedYear}
              </p>
            </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-cards border border-stone-border bg-pure-white p-6 text-sm text-warm-gray" role="status">
            {categoryDocuments.length === 0
              ? 'No hay documentos registrados en esta categoría.'
              : `No se encontraron documentos que coincidan con “${query}”.`}
          </p>
        )}
      </section>
    </section>
  )
}
