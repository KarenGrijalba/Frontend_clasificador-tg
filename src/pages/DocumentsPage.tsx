import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { documents } from '../data/documents'
import { Button } from '../components/ui/Button'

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
    <section>
      <div className="mb-8">
        <p className="text-sm text-warm-gray">Biblioteca académica</p>
        <h1 className="mt-2 font-display text-3xl text-ink-black">Documentos</h1>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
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

      <div className="overflow-hidden rounded-cards border border-stone-border bg-pure-white">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-warm-gray">
            No se encontraron documentos.
          </p>
        ) : (
          filtered.map((document) => (
            <Link
              key={document.id}
              to={`/documentos/${document.id}`}
              className="flex flex-col gap-3 border-b border-stone-border p-5 last:border-b-0 hover:bg-stone-canvas sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h2 className="text-sm font-medium text-ink-black">{document.title}</h2>
                <p className="mt-1 text-xs text-warm-gray">
                  {document.author} · {document.publishedYear}
                </p>
              </div>
              <span className="w-fit shrink-0 rounded-full border border-stone-border px-3 py-1 text-xs text-warm-gray">
                {document.category}
              </span>
            </Link>
          ))
        )}
      </div>
    </section>
  )
}
