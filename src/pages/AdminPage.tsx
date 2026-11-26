import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { DocumentIcon } from '../components/ui/DocumentIcon'
import {
  getAdminDocuments,
  uploadDocuments,
  type UploadFileProgress,
} from '../services/clasificadorApi'
import { formatDateForDisplay } from '../utils/date'

const uploadStageLabels: Record<string, string> = {
  validacion: 'la validación del archivo',
  guardado: 'el guardado del archivo',
  extraccion: 'la extracción de texto',
  clasificacion: 'la clasificación',
  representacion: 'la generación de representaciones',
}

export function AdminPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [selectionError, setSelectionError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processingProgress, setProcessingProgress] = useState<UploadFileProgress[]>([])
  const queryClient = useQueryClient()
  const recentDocuments = useQuery({
    queryKey: ['admin-documents', 'recent'],
    queryFn: () => getAdminDocuments('', '', '', 1, 5, 'fecha_carga'),
  })
  const uploadMutation = useMutation({
    mutationFn: ({ selectedFiles }: { selectedFiles: File[] }) =>
      uploadDocuments(
        selectedFiles,
        setUploadProgress,
        setProcessingProgress,
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-documents'], refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: ['admin-categories'], refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: ['categories'], refetchType: 'all' }),
        queryClient.invalidateQueries({ queryKey: ['documents'], refetchType: 'all' }),
      ])
    },
  })

  function addFiles(fileList: FileList | File[]) {
    const incomingFiles = Array.from(fileList)
    const pdfFiles = incomingFiles.filter((file) => file.name.toLowerCase().endsWith('.pdf'))
    const invalidFiles = incomingFiles.filter((file) => !file.name.toLowerCase().endsWith('.pdf'))

    setSelectionError(
      invalidFiles.length > 0
        ? `Solo se aceptan archivos PDF. Se omitieron: ${invalidFiles.map((file) => file.name).join(', ')}`
        : '',
    )
    if (pdfFiles.length > 0) {
      setFiles((current) => [...current, ...pdfFiles])
      uploadMutation.reset()
      setUploadProgress(0)
      setProcessingProgress([])
    }
  }

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.target.files ?? [])
    event.target.value = ''
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (!uploadMutation.isPending) addFiles(event.dataTransfer.files)
  }

  function submitUpload() {
    if (files.length > 0) {
      setUploadProgress(0)
      setProcessingProgress(files.map((file): UploadFileProgress => ({
        archivo: file.name,
        estado: 'Pendiente de procesamiento',
        enviando: true,
      })))
      uploadMutation.mutate({ selectedFiles: files })
    }
  }

  function removeFile(indexToRemove: number) {
    setFiles((current) => current.filter((_file, index) => index !== indexToRemove))
    uploadMutation.reset()
    setUploadProgress(0)
    setProcessingProgress([])
  }

  return (
    <section className="mx-auto w-full max-w-6xl space-y-8">
      <div className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-7 text-center text-white shadow-xl shadow-blue-900/10 sm:px-9 sm:py-9">
        <div className="absolute -right-10 -top-20 -z-10 size-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-100">Administración · Biblioteca</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Cargar documentos</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue-50/90 sm:text-base">
          Añade un trabajo de grado al sistema para iniciar su procesamiento.
        </p>
      </div>

      <div
        onDragEnter={(event) => {
          event.preventDefault()
          if (!uploadMutation.isPending) setIsDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragging(false)
          }
        }}
        onDrop={handleDrop}
        className={`mx-auto w-full max-w-6xl rounded-[2rem] border-2 border-dashed bg-white p-8 text-center shadow-xl shadow-slate-900/[0.04] transition-all sm:p-14 ${
          isDragging ? 'scale-[1.01] border-blue-500 bg-blue-50 shadow-blue-600/10' : 'border-blue-200 hover:border-blue-400'
        }`}
      >
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-blue-50 text-blue-700 shadow-inner shadow-blue-900/5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-7" aria-hidden="true">
            <path d="M12 16V4m0 0L7 9m5-5 5 5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-5 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Carga un nuevo trabajo de grado</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
          Arrastra uno o varios archivos PDF aquí o selecciónalos desde tu equipo.
        </p>
        {files.length > 0 && (
          <div className="mt-5 max-h-48 overflow-y-auto rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-2 text-left text-sm">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex items-center justify-between gap-3 border-b border-stone-border py-2 last:border-b-0"
              >
                <span className="min-w-0 break-all">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={uploadMutation.isPending}
                  className="shrink-0 rounded px-2 py-1 text-xs text-warm-gray hover:bg-pure-white disabled:opacity-40"
                  aria-label={`Quitar ${file.name}`}
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        )}
        {selectionError && (
          <p role="alert" className="mt-3 text-left text-sm text-warm-gray">{selectionError}</p>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="application/pdf"
          onChange={selectFile}
          className="hidden"
        />
        <Button
          type="button"
          variant="primary"
          className="mt-5"
          onClick={() => inputRef.current?.click()}
        >
          Seleccionar PDF
        </Button>
        {files.length > 0 && (
          <Button
            type="button"
            variant="primary"
            className="ml-2 mt-5"
            disabled={uploadMutation.isPending}
            onClick={submitUpload}
          >
            Iniciar carga ({files.length} {files.length === 1 ? 'archivo' : 'archivos'})
          </Button>
        )}
      </div>

      {(uploadMutation.isPending || uploadMutation.error || uploadMutation.data) && (
        <div className="mx-auto w-full max-w-6xl rounded-[2rem] border border-slate-200 bg-white p-6 text-left shadow-xl shadow-slate-900/[0.04] sm:p-8">
          {uploadMutation.isPending && (
            <div role="status">
              <p className="text-sm font-medium text-ink-black">El proceso de carga comenzó</p>
              <p className="mt-2 text-sm text-warm-gray">
                {uploadProgress < 100
                  ? `Enviando ${files.length === 1 ? 'el archivo' : 'los archivos'} al servidor: ${uploadProgress}%.`
                  : 'Envío completado: 100%. El servidor está validando los archivos y luego mostrará el resultado del procesamiento.'}
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-pure-white"
                role="progressbar"
                aria-label="Progreso de envío de archivos"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploadProgress}
              >
                <div
                  className="h-full rounded-full bg-cyan-signal transition-[width]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              {processingProgress.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {processingProgress.map((item, index) => {
                    const isSending = item.enviando === true
                    const isValidating = isSending && uploadProgress >= 100
                    const isProcessed = item.estado === 'Procesado'
                    const isFailed = item.estado === 'Error'
                    const isPending = !isSending && item.estado === 'Pendiente de procesamiento'
                    const isProcessing = isSending || (!isProcessed && !isFailed && !isPending)
                    const statusLabel = isSending
                      ? isValidating
                        ? 'Validando'
                        : 'Enviando al servidor'
                      : isProcessed
                      ? 'Procesado'
                      : isFailed
                        ? 'Error'
                        : isPending
                          ? 'Pendiente'
                          : 'Procesando'
                    const itemClasses = isProcessed
                      ? 'border-emerald-200 bg-emerald-50'
                      : isFailed
                        ? 'border-rose-200 bg-rose-50'
                        : isProcessing
                          ? 'border-blue-200 bg-blue-50/50'
                          : 'border-stone-border bg-pure-white'
                    const textClasses = isProcessed
                      ? 'text-emerald-800'
                      : isFailed
                        ? 'text-rose-700'
                        : 'text-warm-gray'

                    return (
                      <li
                        key={`${item.id_documento ?? item.archivo}-${index}`}
                        className={`flex items-center justify-between gap-4 rounded-inputs border px-3 py-2 text-xs transition-colors ${itemClasses}`}
                      >
                        <div className="min-w-0">
                          <p className={`break-all font-medium ${isProcessed ? 'text-emerald-900' : 'text-ink-black'}`}>
                            {item.archivo}
                          </p>
                          <p className={`mt-1 ${textClasses}`}>
                            {isSending
                              ? isValidating
                                ? 'Validando…'
                                : 'Enviando al servidor…'
                              : item.estado}
                            {item.id_documento ? ` · ${item.id_documento}` : ''}
                            {item.error ? ` · ${item.error}` : ''}
                          </p>
                        </div>
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-full ${
                            isProcessed
                              ? 'bg-emerald-100 text-emerald-700'
                              : isFailed
                                ? 'bg-rose-100 text-rose-700'
                                : isPending
                                  ? 'bg-slate-100 text-slate-500'
                                  : 'bg-blue-100 text-blue-700'
                          }`}
                          role="img"
                          aria-label={statusLabel}
                          title={statusLabel}
                        >
                          {isProcessing ? (
                            <span className="size-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="size-4"
                              aria-hidden="true"
                            >
                              {isProcessed ? (
                                <path d="m5 12 4 4L19 6" />
                              ) : isFailed ? (
                                <path d="m7 7 10 10M17 7 7 17" />
                              ) : (
                                <>
                                  <circle cx="12" cy="12" r="9" />
                                  <path d="M12 7v5l3 2" />
                                </>
                              )}
                            </svg>
                          )}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )}

          {uploadMutation.error && (
            <div role="alert" className="mt-4 rounded-cards border border-stone-border p-4 text-left text-sm text-warm-gray">
              No se pudo completar la carga: {uploadMutation.error instanceof Error
                ? uploadMutation.error.message
                : 'Ocurrió un error inesperado.'}
            </div>
          )}

          {uploadMutation.data && (
            <div className="mt-6 text-left">
              <p role="status" className="text-sm font-medium">
                {uploadMutation.data.fallidos === 0
                  ? `Proceso finalizado con éxito: ${uploadMutation.data.exitosos} documentos guardados.`
                  : `Proceso finalizado: ${uploadMutation.data.exitosos} exitosos y ${uploadMutation.data.fallidos} fallidos.`}
              </p>
              <ul className="mt-3 space-y-3">
                {uploadMutation.data.resultados.map((result, index) => (
                  <li
                    key={`${result.archivo}-${index}`}
                    className={`rounded-inputs border px-3 py-2 text-sm ${
                      result.exito
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-rose-200 bg-rose-50'
                    }`}
                  >
                    <p className={`break-all font-medium ${result.exito ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {result.archivo}
                    </p>
                    {result.exito ? (
                      <p className="mt-1 text-xs text-emerald-700">
                        Documento guardado con el código: {result.id_documento}
                      </p>
                    ) : (
                      <p role="alert" className="mt-1 text-xs text-rose-700">
                        {result.id_documento_existente ? (
                          result.error ?? `El documento ya existe con código ${result.id_documento_existente}.`
                        ) : (
                          <>
                            No se pudo procesar{result.etapa_fallida
                              ? ` durante ${uploadStageLabels[result.etapa_fallida] ?? result.etapa_fallida}`
                              : ''}.
                            {result.error ? ` ${result.error}` : ''}
                            {result.id_documento && ` Código asignado: ${result.id_documento}.`}
                            {result.datos_parciales_guardados && ' El documento quedó guardado parcialmente; revisa su estado antes de intentar cargarlo de nuevo.'}
                          </>
                        )}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Actividad</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">Documentos recientes</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {recentDocuments.isLoading ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Cargando documentos…</p>
          ) : recentDocuments.error ? (
            <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
              {recentDocuments.error instanceof Error ? recentDocuments.error.message : 'No se pudieron cargar los documentos.'}
            </p>
          ) : (recentDocuments.data?.documents ?? []).map((document) => (
            <Link
              key={document.id}
              to={`/admin/documentos/${encodeURIComponent(document.code)}`}
              state={{ returnTo: '/admin/cargar' }}
              aria-label={`Ver detalles del documento ${document.title} (${document.code})`}
              className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <DocumentIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-display text-base font-bold leading-snug text-slate-900">{document.title}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {document.categoryIsPredicted ? 'Predicción' : 'Categoría'}: {document.category}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Código: {document.code}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Cargado: {document.uploadedAt
                    ? formatDateForDisplay(document.uploadedAt)
                    : 'Fecha no disponible'}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {document.processingState}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
