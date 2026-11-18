import { Button } from '../components/ui/Button'

export function AdminPage() {
  return (
    <section className="space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm text-warm-gray">Perfil administrador</p>
        <h1 className="font-display text-4xl leading-tight text-ink-black sm:text-heading-sm">
          Gestiona los documentos
        </h1>
        <p className="text-base text-warm-gray">
          Carga PDF y consulta el estado de clasificación de los trabajos.
        </p>
      </div>

      <div className="rounded-cards border border-dashed border-stone-muted bg-pure-white p-8 text-center">
        <p className="mb-4 text-sm text-warm-gray">
          Selecciona uno o varios archivos PDF
        </p>
        <Button variant="primary">Cargar documentos</Button>
      </div>
    </section>
  )
}
