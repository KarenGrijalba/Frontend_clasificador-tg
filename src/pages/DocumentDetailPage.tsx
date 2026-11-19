import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { documents } from '../data/documents'

export function DocumentDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const document = documents.find((item) => item.id === id) ?? documents[0]
  const isAdminBrowse = location.pathname.startsWith('/admin/explorar/')
  const returnToAdmin = user?.role === 'administrador' && !isAdminBrowse

  return (
    <section>
      <Link
        to={
          isAdminBrowse
            ? `/admin/explorar/categorias/${document.categoryId}`
            : returnToAdmin
              ? '/admin/documentos'
              : `/categorias/${document.categoryId}`
        }
        className="inline-flex min-h-9 items-center rounded-full border border-stone-border bg-pure-white px-4 text-sm text-warm-gray hover:text-ink-black"
      >
        ← Volver
      </Link>

      <article className="mt-6 rounded-cards border border-stone-border bg-pure-white p-6 sm:p-8">
        <p className="text-xs text-warm-gray">{document.category}</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-ink-black">
          {document.title}
        </h1>

        <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-stone-border pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs text-warm-gray">Código</dt>
            <dd className="mt-1 text-sm">{document.code}</dd>
          </div>
          <div>
            <dt className="text-xs text-warm-gray">Autores</dt>
            <dd className="mt-1 text-sm">{document.author}</dd>
          </div>
          <div>
            <dt className="text-xs text-warm-gray">Año de publicación</dt>
            <dd className="mt-1 text-sm">{document.publishedYear}</dd>
          </div>
          <div>
            <dt className="text-xs text-warm-gray">Páginas</dt>
            <dd className="mt-1 text-sm">{document.pages}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-warm-gray">Palabras clave</dt>
            <dd className="mt-1 text-sm">{document.keywords.join(', ')}</dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <dt className="text-xs text-warm-gray">Resumen</dt>
            <dd className="mt-1 max-w-4xl text-sm leading-6 text-warm-gray">
              {document.summary}
            </dd>
          </div>
        </dl>
      </article>

      <section className="mt-6 overflow-hidden rounded-cards border border-stone-border bg-pure-white">
        <div className="border-b border-stone-border px-5 py-3">
          <h2 className="text-sm font-medium">Vista previa del documento</h2>
        </div>
        {document.pdfUrl ? (
          <iframe
            src={document.pdfUrl}
            title={`Vista previa de ${document.title}`}
            className="h-[720px] w-full border-0"
          />
        ) : (
          <div className="grid min-h-[420px] place-items-center bg-stone-canvas p-8 text-center">
            <div className="max-w-sm">
              <div className="mx-auto grid size-14 place-items-center rounded-full border border-stone-border bg-pure-white text-sm">
                PDF
              </div>
              <p className="mt-4 text-sm text-warm-gray">
                El PDF estará disponible cuando el backend entregue la ruta del documento.
              </p>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}
