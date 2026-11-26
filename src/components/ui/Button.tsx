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
      'border-action-primary-hover bg-action-primary text-pure-white hover:bg-action-primary-hover',
    secondary:
      'border-stone-border bg-pure-white text-ink-black hover:border-stone-muted',
  }

  return (
    <button
      className={`inline-flex min-h-9 items-center justify-center rounded-full border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
