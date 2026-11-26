import { lazy, Suspense } from 'react'
import { BOTPRESS_CLIENT_ID } from '../config/env'
import { PageHero } from '../components/ui/PageHero'

const Webchat = lazy(() =>
  import('@botpress/webchat').then(({ Webchat: BotpressWebchat }) => ({
    default: BotpressWebchat,
  }))
)

export function ChatPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-6xl flex-col">
      <PageHero
        eyebrow="Asistente virtual"
        title="Chatbot"
        description="Consulta tus dudas sobre los trabajos de grado de la biblioteca."
      />

      {BOTPRESS_CLIENT_ID ? (
        <div className="w-full overflow-hidden rounded-cards border border-stone-border bg-pure-white shadow-md">
          <Suspense
            fallback={
              <div
                role="status"
                className="grid min-h-[480px] place-items-center text-sm text-warm-gray"
              >
                Cargando el chatbot...
              </div>
            }
          >
            <Webchat
              clientId={BOTPRESS_CLIENT_ID}
              style={{
                width: '100%',
                height: 'min(72vh, 720px)',
                minHeight: '480px',
              }}
            />
          </Suspense>
        </div>
      ) : (
        <div
          role="alert"
          className="rounded-cards border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950"
        >
          <p className="font-semibold">El chatbot no está configurado todavía.</p>
          <p className="mt-2">
            Configura la variable pública VITE_BOTPRESS_CLIENT_ID con el Client
            ID del Webchat de Botpress y vuelve a iniciar o desplegar el frontend.
          </p>
        </div>
      )}
    </section>
  )
}
