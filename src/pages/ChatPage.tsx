import { Link } from 'react-router-dom'
import { PageHero } from '../components/ui/PageHero'

export function ChatPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-6xl flex-col">
      <PageHero
        eyebrow="Asistente virtual"
        title="Chatbot"
        description="Consulta tus dudas sobre los trabajos de grado de la biblioteca."
      />

      <div className="flex flex-1 flex-col rounded-cards border border-stone-border bg-pure-white">
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div className="max-w-md">
            <p className="text-sm text-warm-gray">
              El backend todavía no ofrece un endpoint de chat; esta función no está conectada.
            </p>
            <Link
              to="/explorar"
              className="mt-4 inline-flex min-h-9 items-center rounded-full border border-action-primary-hover bg-action-primary px-4 text-sm font-bold text-pure-white transition-colors hover:bg-action-primary-hover"
            >
              Explorar documentos
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
