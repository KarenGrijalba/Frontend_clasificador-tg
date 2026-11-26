import { useEffect, useRef } from 'react'

interface ToastProps {
  message: string
  variant: 'success' | 'error'
  onDismiss: () => void
  duration?: number
}

export function Toast({
  message,
  variant,
  onDismiss,
  duration = variant === 'error' ? 6000 : 4000,
}: ToastProps) {
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onDismissRef.current(), duration)
    return () => window.clearTimeout(timeoutId)
  }, [message, duration])

  const isError = variant === 'error'

  return (
    <div className="fixed bottom-4 right-4 z-[70] w-[calc(100%-2rem)] max-w-sm">
      <div
        role={isError ? 'alert' : 'status'}
        className={`flex items-start gap-3 rounded-cards border bg-pure-white p-4 shadow-xl ${
          isError
            ? 'border-rose-200 text-rose-800'
            : 'border-cyan-signal/40 text-cyan-edge'
        }`}
      >
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold ${
            isError ? 'bg-rose-100' : 'bg-cyan-signal/10'
          }`}
        >
          {isError ? '!' : '✓'}
        </span>
        <p className="flex-1 text-sm">{message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="grid size-6 shrink-0 place-items-center rounded-full text-warm-gray hover:bg-stone-canvas"
          aria-label="Cerrar notificación"
        >
          ×
        </button>
      </div>
    </div>
  )
}
