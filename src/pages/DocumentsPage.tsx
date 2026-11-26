import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { documents } from '../data/documents'
import { Button } from '../components/ui/Button'
import { DocumentIcon } from '../components/ui/DocumentIcon'
import { PageHero } from '../components/ui/PageHero'

export function DocumentsPage() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim()
    if (!normalized) return documents
    return documents.filter((document) =>
      `${document.title} ${document.author} ${document.category}`
        .toLowerCase()
        .includes(normalized),
    )
  }, [query])

  return (
    <section className="mx-auto w-full max-w-6xl">
      <PageHero
        eyebrow="Biblioteca académica"
        title="Explorar documentos"
        description="Encuentra trabajos de grado por título, autor o categoría."
      />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-10 flex-1 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
          placeholder="Buscar por título, autor o categoría"
          aria-label="Buscar documentos"
        />
        <Button variant="secondary">Filtros</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-warm-gray">
            No se encontraron documentos.
          </p>
        ) : (
          filtered.map((document) => (
            <Link
              key={document.id}
              to={`/documentos/${document.id}`}
              className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60 hover:shadow-lg"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <DocumentIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-bold leading-snug text-slate-900">{document.title}</h2>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {document.author} · {document.publishedYear}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {document.category}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </section>
  )
}
