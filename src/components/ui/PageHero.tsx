import type { ReactNode } from 'react'

interface PageHeroProps {
  eyebrow: string
  title: string
  description?: string
  children?: ReactNode
}

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <header className="relative isolate mx-auto mb-8 w-full max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-7 text-center text-white shadow-xl shadow-blue-900/10 sm:px-9 sm:py-9">
      <div className="absolute -right-10 -top-20 -z-10 size-64 rounded-full bg-cyan-300/20 blur-3xl" />
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-100">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      {description && (
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-blue-50/90 sm:text-base">
          {description}
        </p>
      )}
      {children && <div className="mt-5 flex justify-center">{children}</div>}
    </header>
  )
}
