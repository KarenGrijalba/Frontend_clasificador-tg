import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '../components/ui/Button'
import {
  getAdminDocuments,
  uploadDocuments,
  type UploadFileProgress,
} from '../services/clasificadorApi'

const uploadStageLabels: Record<string, string> = {
  validacion: 'la validación del archivo',
  guardado: 'el guardado del archivo',
  extraccion: 'la extracción de texto',
  clasificacion: 'la clasificación',
  preprocesamiento: 'el preprocesamiento',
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
      await queryClient.invalidateQueries({ queryKey: ['admin-documents'] })
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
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
      setProcessingProgress([])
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
    <section className="space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm text-warm-gray">Administración</p>
        <h1 className="font-display text-3xl text-ink-black">Cargar documentos</h1>
        <p className="text-base text-warm-gray">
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
        className={`mx-auto max-w-2xl rounded-cards border bg-pure-white p-8 text-center transition-colors sm:p-12 ${
          isDragging ? 'border-cyan-signal bg-stone-canvas' : 'border-stone-border'
        }`}
      >
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-stone-border">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-7" aria-hidden="true">
            <path d="M12 16V4m0 0L7 9m5-5 5 5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-5 text-base font-medium">Carga un nuevo trabajo de grado</h2>
        <p className="mt-2 text-sm text-warm-gray">
          Arrastra uno o varios archivos PDF aquí o selecciónalos desde tu equipo.
        </p>
        {files.length > 0 && (
          <div className="mt-4 max-h-48 overflow-y-auto rounded-cards border border-stone-border bg-stone-canvas px-4 py-2 text-left text-sm">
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

        {uploadMutation.isPending && (
          <div role="status" className="mt-6 rounded-cards border border-stone-border bg-stone-canvas p-4 text-left">
            <p className="text-sm font-medium text-ink-black">El proceso de carga comenzó</p>
            {uploadProgress < 100 ? (
              <>
                <p className="mt-2 text-sm text-warm-gray">
                  Enviando {files.length === 1 ? 'el archivo' : 'los archivos'} al servidor: {uploadProgress}%.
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
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-warm-gray">
                  Archivos recibidos. El servidor está procesando cada PDF. El estado se actualiza conforme avanza
                  por validación, extracción, clasificación y preprocesamiento.
                </p>
                {processingProgress.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {processingProgress.map((item, index) => (
                      <li
                        key={`${item.id_documento ?? item.archivo}-${index}`}
                        className="rounded-inputs border border-stone-border bg-pure-white px-3 py-2 text-xs"
                      >
                        <p className="break-all font-medium">{item.archivo}</p>
                        <p className="mt-1 text-warm-gray">
                          {item.estado}
                          {item.id_documento ? ` · ${item.id_documento}` : ''}
                          {item.error ? ` · ${item.error}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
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
          <div className="mt-6 rounded-cards border border-stone-border p-4 text-left">
            <p role="status" className="text-sm font-medium">
              {uploadMutation.data.fallidos === 0
                ? `Proceso finalizado con éxito: ${uploadMutation.data.exitosos} documentos guardados.`
                : `Proceso finalizado: ${uploadMutation.data.exitosos} exitosos y ${uploadMutation.data.fallidos} fallidos.`}
            </p>
            <ul className="mt-3 space-y-3">
              {uploadMutation.data.resultados.map((result, index) => (
                <li
                  key={`${result.archivo}-${index}`}
                  className="rounded-inputs border border-stone-border px-3 py-2 text-sm"
                >
                  <p className="break-all font-medium">{result.archivo}</p>
                  {result.exito ? (
                    <p className="mt-1 text-xs text-cyan-edge">
                      Documento guardado con el código: {result.id_documento}
                    </p>
                  ) : (
                    <p role="alert" className="mt-1 text-xs text-warm-gray">
                      No se pudo procesar{result.etapa_fallida
                        ? ` durante ${uploadStageLabels[result.etapa_fallida] ?? result.etapa_fallida}`
                        : ''}.
                      {result.error ? ` ${result.error}` : ''}
                      {result.id_documento && ` Código asignado: ${result.id_documento}.`}
                      {result.datos_parciales_guardados && ' El documento quedó guardado parcialmente; revisa su estado antes de intentar cargarlo de nuevo.'}
                      {result.id_documento_existente
                        ? ` Código del documento existente: ${result.id_documento_existente}.`
                        : ''}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-sm font-medium">Documentos recientes</h2>
        <div className="overflow-hidden rounded-cards border border-stone-border bg-pure-white">
          {recentDocuments.isLoading ? (
            <p className="p-4 text-sm text-warm-gray">Cargando documentos…</p>
          ) : recentDocuments.error ? (
            <p role="alert" className="p-4 text-sm text-warm-gray">
              {recentDocuments.error instanceof Error ? recentDocuments.error.message : 'No se pudieron cargar los documentos.'}
            </p>
          ) : (recentDocuments.data?.documents ?? []).map((document) => (
            <div key={document.id} className="flex items-center justify-between gap-4 border-b border-stone-border p-4 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{document.title}</p>
                <p className="mt-1 text-xs text-warm-gray">
                  {document.categoryIsPredicted ? 'Predicción' : 'Categoría'}: {document.category}
                </p>
                <p className="mt-1 text-xs text-warm-gray">
                  Cargado: {document.uploadedAt
                    ? new Date(document.uploadedAt).toLocaleDateString()
                    : 'Fecha no disponible'}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-stone-border px-3 py-1 text-xs text-warm-gray">
                {document.processingState}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
