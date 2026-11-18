import { NavLink, Outlet } from 'react-router-dom'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-stone-canvas text-ink-black">
      <header className="border-b border-stone-border bg-pure-white">
        <div className="mx-auto flex min-h-16 max-w-page items-center justify-between px-4 sm:px-6">
          <NavLink
            to="/consultor"
            className="flex items-center gap-2 text-sm font-medium"
            aria-label="Ir al inicio"
          >
            <span className="grid size-8 place-items-center rounded-full bg-ink-black text-xs text-pure-white">
              TG
            </span>
            <span>Clasificador TG</span>
          </NavLink>

          <nav className="flex items-center gap-1" aria-label="Navegación principal">
            <NavLink
              to="/consultor"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-sky-wash text-cyan-edge'
                    : 'text-warm-gray hover:text-ink-black'
                }`
              }
            >
              Consultor
            </NavLink>
            <NavLink
              to="/administrador"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-sky-wash text-cyan-edge'
                    : 'text-warm-gray hover:text-ink-black'
                }`
              }
            >
              Administrador
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-page px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>
    </div>
  )
}
