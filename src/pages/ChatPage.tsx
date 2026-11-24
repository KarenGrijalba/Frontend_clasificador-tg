import { Link } from 'react-router-dom'

export function ChatPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-3xl flex-col">
      <div className="mb-6">
        <p className="text-sm text-warm-gray">Asistente virtual</p>
        <h1 className="mt-2 font-display text-3xl text-ink-black">Chatbot</h1>
      </div>

      <div className="flex flex-1 flex-col rounded-cards border border-stone-border bg-pure-white">
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div className="max-w-md">
            <p className="text-sm text-warm-gray">
              El backend todavía no ofrece un endpoint de chat; esta función no está conectada.
            </p>
            <Link
              to="/explorar"
              className="mt-4 inline-flex min-h-9 items-center rounded-full border border-cyan-edge bg-cyan-signal px-4 text-sm font-semibold text-pure-white transition-colors hover:bg-cyan-edge"
            >
              Explorar documentos
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
