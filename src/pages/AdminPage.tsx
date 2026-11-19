import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '../components/ui/Button'
import { getAdminDocuments, uploadDocuments } from '../services/clasificadorApi'

export function AdminPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const queryClient = useQueryClient()
  const recentDocuments = useQuery({
    queryKey: ['admin-documents', '', '', ''],
    queryFn: () => getAdminDocuments('', '', ''),
  })
  const uploadMutation = useMutation({
    mutationFn: uploadDocuments,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-documents'] }),
  })

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []))
    uploadMutation.reset()
  }

  function submitUpload() {
    if (files.length > 0) uploadMutation.mutate(files)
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

      <div className="mx-auto max-w-2xl rounded-cards border border-stone-border bg-pure-white p-8 text-center sm:p-12">
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-stone-border">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-7" aria-hidden="true">
            <path d="M12 16V4m0 0L7 9m5-5 5 5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-5 text-base font-medium">Carga un nuevo trabajo de grado</h2>
        <p className="mt-2 text-sm text-warm-gray">
          Arrastra tu archivo PDF aquí o haz clic para seleccionarlo desde tu equipo.
        </p>
        {files.length > 0 && (
          <div className="mt-4 rounded-cards border border-stone-border bg-stone-canvas px-4 py-2 text-left text-sm">
            {files.map((file) => <p key={`${file.name}-${file.lastModified}`}>{file.name}</p>)}
          </div>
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
          Seleccionar archivo
        </Button>
        {files.length > 0 && (
          <Button
            type="button"
            variant="primary"
            className="ml-2 mt-5"
            disabled={uploadMutation.isPending}
            onClick={submitUpload}
          >
            {uploadMutation.isPending ? 'Procesando…' : `Cargar ${files.length} PDF`}
          </Button>
        )}
        {uploadMutation.error && (
          <p role="alert" className="mt-4 text-sm text-warm-gray">
            {uploadMutation.error instanceof Error ? uploadMutation.error.message : 'No se pudieron cargar los documentos.'}
          </p>
        )}
        {uploadMutation.data && (
          <p role="status" className="mt-4 text-sm text-warm-gray">
            {uploadMutation.data.mensaje}: {uploadMutation.data.exitosos} exitosos, {uploadMutation.data.fallidos} fallidos.
          </p>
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
          ) : (recentDocuments.data ?? []).map((document) => (
            <div key={document.id} className="flex items-center justify-between gap-4 border-b border-stone-border p-4 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{document.title}</p>
                <p className="mt-1 text-xs text-warm-gray">{document.category}</p>
              </div>
              <span className="shrink-0 rounded-full border border-stone-border px-3 py-1 text-xs capitalize text-warm-gray">
                {document.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
