import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { apiRequestBlob } from '../services/apiClient'
import { getDocument } from '../services/clasificadorApi'
import { PageHero } from '../components/ui/PageHero'

export function DocumentDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const documentQuery = useQuery({
    queryKey: ['document', id],
    queryFn: () => getDocument(id ?? ''),
    enabled: Boolean(id),
  })
  const document = documentQuery.data
  const authors = document?.author
    .split(',')
    .map((author) => author.trim())
    .filter(Boolean) ?? []
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState('')
  const isAdminBrowse = location.pathname.startsWith('/admin/explorar/')
  const returnToUpload = location.state?.returnTo === '/admin/cargar'
  const returnToAdmin = user?.role === 'administrador' && !isAdminBrowse

  useEffect(() => {
    let objectUrl: string | null = null
    let cancelled = false
    if (!document?.pdfUrl) {
      setPdfUrl(null)
      return
    }
    setPdfError('')
    apiRequestBlob(document.pdfUrl)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob)
        if (cancelled) URL.revokeObjectURL(objectUrl)
        else setPdfUrl(objectUrl)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPdfError(error instanceof Error ? error.message : 'No se pudo cargar el PDF.')
        }
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [document?.pdfUrl])

  if (documentQuery.isLoading) {
    return <p className="py-8 text-sm text-warm-gray">Cargando documento…</p>
  }

  if (documentQuery.error || !document) {
    return (
      <section className="mx-auto w-full max-w-6xl">
        <Link
          to={
            returnToUpload
              ? '/admin/cargar'
              : returnToAdmin
                ? '/admin/documentos'
                : isAdminBrowse
                  ? '/admin/explorar'
                  : '/explorar'
          }
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 text-sm font-bold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {returnToUpload ? 'Volver a cargar documentos' : 'Volver a explorar'}
        </Link>
        <p role="alert" className="mt-6 text-sm text-warm-gray">
          {documentQuery.error instanceof Error
            ? documentQuery.error.message
            : 'No se encontró el documento.'}
        </p>
      </section>
    )
  }

  return (
    <section>
      <Link
        to={
          returnToUpload
            ? '/admin/cargar'
            : isAdminBrowse
              ? `/admin/explorar/categorias/${document.browseCategoryId}`
              : returnToAdmin
                ? '/admin/documentos'
                : `/categorias/${document.browseCategoryId}`
        }
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 text-sm font-bold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
          <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Volver
      </Link>

      <div className="mt-6">
        <PageHero
          eyebrow={`Categoría · ${document.browseCategory}`}
          title={document.title}
          description={`${document.author || 'Autor no disponible'}${document.publishedYear > 0 ? ` · ${document.publishedYear}` : ''}`}
        />
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/[0.04] sm:p-8">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.7fr)]">
          <div className="min-w-0 text-center lg:border-l-2 lg:border-blue-100 lg:px-4 lg:first:border-l-0">
            <dt className="text-xs font-bold uppercase tracking-wide text-blue-700">Código</dt>
            <dd className="mt-2 text-sm text-slate-800">{document.code}</dd>
          </div>
          <div className="min-w-0 text-center lg:border-l-2 lg:border-blue-100 lg:px-4">
            <dt className="text-xs font-bold uppercase tracking-wide text-blue-700">Autores</dt>
            <dd className="mt-2 text-sm leading-6 text-slate-800">
              {authors.length > 0
                ? authors.map((author, index) => <span key={`${author}-${index}`} className="block">{author}</span>)
                : 'No disponible'}
            </dd>
          </div>
          {document.publishedYear > 0 && (
            <div className="min-w-0 text-center lg:border-l-2 lg:border-blue-100 lg:px-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-blue-700">Año de publicación</dt>
              <dd className="mt-2 text-sm text-slate-800">{document.publishedYear}</dd>
            </div>
          )}
          {document.pages > 0 && (
            <div className="min-w-0 text-center lg:border-l-2 lg:border-blue-100 lg:px-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-blue-700">Páginas</dt>
              <dd className="mt-2 text-sm text-slate-800">{document.pages}</dd>
            </div>
          )}
        </dl>

        <section className="mt-6 border-t border-slate-100 pt-5" aria-labelledby="document-keywords">
          <h2 id="document-keywords" className="text-xs font-bold uppercase tracking-wide text-blue-700">
            Palabras clave
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {document.keywords.length > 0 ? document.keywords.map((keyword, index) => (
              <li key={`${keyword}-${index}`} className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800">
                {keyword}
              </li>
            )) : (
              <li className="text-sm text-slate-500">No disponible</li>
            )}
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-blue-100 border-l-4 border-l-blue-500 bg-blue-50/50 p-5 sm:p-6" aria-labelledby="document-summary">
          <h2 id="document-summary" className="font-display text-xl font-bold text-slate-900">
            Resumen
          </h2>
          <p className="mt-3 max-w-5xl text-sm leading-7 text-slate-600">
            {document.summary || 'No disponible'}
          </p>
        </section>
      </article>

      <section className="mt-6 overflow-hidden rounded-cards border border-stone-border bg-pure-white">
        <div className="border-b border-stone-border px-6 py-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Documento completo</p>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-900">Vista previa</h2>
        </div>
        {pdfError ? (
          <p role="alert" className="p-5 text-sm text-warm-gray">{pdfError}</p>
        ) : pdfUrl ? (
          <iframe
            src={pdfUrl}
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
                {document.pdfUrl ? 'Cargando vista previa del PDF…' : 'Este documento no tiene un PDF disponible.'}
              </p>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}
