import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Button } from '../components/ui/Button'
import { documents } from '../data/documents'

export function AdminPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState('')

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    setFileName(event.target.files?.[0]?.name ?? '')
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
        {fileName && (
          <p className="mt-4 rounded-cards border border-stone-border bg-stone-canvas px-4 py-2 text-sm">
            {fileName}
          </p>
        )}
        <input
          ref={inputRef}
          type="file"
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
      </div>

      <div>
        <h2 className="mb-4 text-sm font-medium">Documentos recientes</h2>
        <div className="overflow-hidden rounded-cards border border-stone-border bg-pure-white">
          {documents.map((document) => (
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
