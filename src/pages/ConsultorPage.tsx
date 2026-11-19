import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../components/ui/Button'
import { categories, documents } from '../data/documents'

export function ConsultorPage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const isAdminView = user?.role === 'administrador' || location.pathname.startsWith('/admin/')
  const search = query.trim().toLocaleLowerCase()

  const matchingCategories = categories.filter(
    (category) =>
      category.status === 'activo' &&
      `${category.name} ${category.description}`.toLocaleLowerCase().includes(search),
  )
  const matchingDocuments = documents.filter(
    (document) =>
      document.status === 'activo' &&
      `${document.title} ${document.author} ${document.category} ${document.keywords.join(' ')}`
        .toLocaleLowerCase()
        .includes(search),
  )

  function submit(event: FormEvent) {
    event.preventDefault()
  }

  return (
    <section className="mx-auto max-w-3xl py-6 sm:py-12">
      <div className="mb-8 text-center">
        <p className="mb-3 text-sm text-warm-gray">Sistema de consulta</p>
        <h1 className="font-display text-3xl leading-tight text-ink-black sm:text-[40px]">
          Encuentra trabajos de grado
        </h1>
        <p className="mt-3 text-sm text-warm-gray">
          Busca por título, autor, categoría o palabras clave.
        </p>
      </div>

      <form onSubmit={submit} className="rounded-cards border border-stone-border bg-pure-white p-3 shadow-md">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 flex-1 rounded-inputs border border-transparent px-4 text-sm text-ink-black placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
            placeholder="Buscar trabajos de grado"
            aria-label="Buscar trabajos de grado"
          />
          <Button type="submit" variant="primary" className="min-h-11 px-6">
            Buscar
          </Button>
        </div>
      </form>

      <div className="mt-8 space-y-8">
        <section>
          <h2 className="mb-3 text-sm font-medium">
            {search ? 'Categorías' : 'Explorar categorías'}
          </h2>
          {matchingCategories.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {matchingCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() =>
                    navigate(
                      `${isAdminView ? '/admin/explorar/categorias' : '/categorias'}/${category.id}`,
                    )
                  }
                  className="rounded-cards border border-stone-border bg-pure-white p-5 text-left transition-colors hover:border-stone-muted"
                >
                  <span className="block text-sm font-medium">{category.name}</span>
                  <span className="mt-1 block text-xs text-warm-gray">
                    {category.count} documentos
                  </span>
                </button>
              ))}
            </div>
          ) : (
            search && (
              <p className="rounded-cards border border-stone-border bg-pure-white p-4 text-sm text-warm-gray">
                No se encontraron categorías para “{query}”.
              </p>
            )
          )}
        </section>

        {search && (
          <section>
            <h2 className="mb-3 text-sm font-medium">Documentos</h2>
            {matchingDocuments.length > 0 ? (
              <div className="overflow-hidden rounded-cards border border-stone-border bg-pure-white">
                {matchingDocuments.map((document) => (
                  <button
                    key={document.id}
                    type="button"
                    onClick={() =>
                      navigate(
                        `${isAdminView ? '/admin/explorar/documentos' : '/documentos'}/${document.id}`,
                      )
                    }
                    className="block w-full border-b border-stone-border p-4 text-left last:border-b-0 hover:bg-stone-canvas"
                  >
                    <span className="block text-sm font-medium">{document.title}</span>
                    <span className="mt-1 block text-xs text-warm-gray">
                      {document.author} · {document.category} · {document.publishedYear}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-cards border border-stone-border bg-pure-white p-4 text-sm text-warm-gray">
                No se encontraron documentos para “{query}”.
              </p>
            )}
          </section>
        )}
      </div>
    </section>
  )
}
