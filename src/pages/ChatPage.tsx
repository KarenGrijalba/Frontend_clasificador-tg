import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../components/ui/Button'

interface Message {
  role: 'assistant' | 'user'
  text: string
}

export function ChatPage() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Hola. ¿Sobre qué trabajos de grado te gustaría consultar?',
    },
  ])

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = message.trim()
    if (!text) return
    setMessages((current) => [
      ...current,
      { role: 'user', text },
      {
        role: 'assistant',
        text: 'Puedes consultar los documentos clasificados en la sección Documentos.',
      },
    ])
    setMessage('')
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-3xl flex-col">
      <div className="mb-6">
        <p className="text-sm text-warm-gray">Asistente virtual</p>
        <h1 className="mt-2 font-display text-3xl text-ink-black">Chatbot</h1>
      </div>

      <div className="flex flex-1 flex-col rounded-cards border border-stone-border bg-pure-white">
        <div className="flex-1 space-y-3 p-5">
          {messages.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={`max-w-[85%] rounded-cards border px-4 py-3 text-sm ${
                item.role === 'user'
                  ? 'ml-auto border-cyan-edge bg-sky-wash'
                  : 'border-stone-border bg-stone-canvas'
              }`}
            >
              {item.text}
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="border-t border-stone-border p-3">
          <div className="flex gap-2">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="min-h-10 flex-1 rounded-inputs border border-stone-muted px-3 text-sm placeholder:text-warm-gray focus:border-cyan-signal focus:outline-none focus:ring-2 focus:ring-cyan-signal"
              placeholder="Escribe tu consulta..."
              aria-label="Mensaje para el chatbot"
            />
            <Button type="submit" variant="primary" aria-label="Enviar mensaje">
              Enviar
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}
