import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-display text-heading-sm text-ink-black">Página no encontrada</h1>
      <p className="mt-3 text-sm text-warm-gray">
        La ruta solicitada no forma parte de la aplicación.
      </p>
      <Link className="mt-6 inline-block" to="/consultor">
        <Button variant="primary">Volver al consultor</Button>
      </Link>
    </section>
  )
}
