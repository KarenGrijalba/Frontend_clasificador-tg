import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'border-cyan-edge bg-cyan-signal text-pure-white hover:bg-cyan-edge',
    secondary:
      'border-stone-border bg-pure-white text-ink-black hover:border-stone-muted',
  }

  return (
    <button
      className={`inline-flex min-h-9 items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-signal focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
