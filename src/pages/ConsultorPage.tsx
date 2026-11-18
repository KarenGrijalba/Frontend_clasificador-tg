import { Button } from '../components/ui/Button'

export function ConsultorPage() {
  return (
    <section className="space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm text-warm-gray">Perfil consultor</p>
        <h1 className="font-display text-4xl leading-tight text-ink-black sm:text-heading-sm">
          Explora los trabajos de grado
        </h1>
        <p className="text-base text-warm-gray">
          Busca documentos, categorías y resultados clasificados por el sistema.
        </p>
      </div>

      <div className="rounded-cards border border-stone-border bg-pure-white p-6 shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            className="min-h-10 flex-1 rounded-inputs border border-stone-muted bg-pure-white px-3 text-sm text-ink-black placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
            placeholder="Buscar por título, autor o palabra clave"
            aria-label="Buscar trabajos de grado"
          />
          <Button variant="primary">Buscar</Button>
        </div>
      </div>
    </section>
  )
}
