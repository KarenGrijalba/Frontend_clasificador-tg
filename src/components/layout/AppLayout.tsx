import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

function Icon({ name }: { name: 'explore' | 'upload' | 'document' | 'category' | 'chat' | 'users' | 'menu' }) {
  const paths = {
    explore: 'M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15zm5.5-2l5 5',
    upload: 'M12 16V4m0 0L7 9m5-5 5 5M5 20h14',
    document: 'M7 3h7l4 4v14H7z M14 3v5h5',
    category: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    chat: 'M4 5h16v11H9l-5 4v-4H4zM8 9h8M8 12h5',
    users: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8zm7-7a4 4 0 010 7m3 10v-2a4 4 0 00-3-3.87',
    menu: 'M4 6h16M4 12h16M4 18h16',
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
      {name === 'explore' ? (
        <path d={paths.explore} />
      ) : (
        <path d={paths[name]} />
      )}
    </svg>
  )
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'administrador'

  const navItems = isAdmin
    ? [
        { to: '/admin/explorar', label: 'Explorar', icon: 'explore' as const },
        { to: '/admin/chat', label: 'Chatbot', icon: 'chat' as const },
        { to: '/admin/cargar', label: 'Cargar documentos', icon: 'upload' as const },
        { to: '/admin/documentos', label: 'Documentos', icon: 'document' as const },
        { to: '/admin/categorias', label: 'Categorías', icon: 'category' as const },
        { to: '/admin/usuarios', label: 'Usuarios', icon: 'users' as const },
      ]
    : [
        { to: '/explorar', label: 'Explorar', icon: 'explore' as const },
        { to: '/chat', label: 'Chatbot', icon: 'chat' as const },
      ]

  return (
    <div className="app-shell min-h-screen text-ink-black">
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center border-b border-stone-border/80 bg-white/90 px-4 shadow-sm backdrop-blur-xl lg:hidden">
        <button
          type="button"
          className="grid size-10 place-items-center rounded-full border border-stone-border"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Abrir menú"
        >
          <Icon name="menu" />
        </button>
        <span className="ml-3 text-sm font-medium">
          Sistema de clasificación de trabajos de grado
        </span>
      </header>

      {menuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-ink-black/20 lg:hidden"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col border-r border-stone-border/80 bg-white/90 shadow-xl shadow-slate-900/5 backdrop-blur-xl transition-transform lg:z-20 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-stone-border/80 px-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-blue-600 text-xs font-extrabold tracking-wide text-white shadow-lg shadow-blue-600/25">
            TG
          </span>
          <span className="text-sm font-bold leading-snug tracking-tight text-slate-900">
            Clasificador
            <span className="block text-xs font-medium text-slate-500">Trabajos de grado</span>
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  isActive ||
                  (item.to === '/admin/explorar' &&
                    (location.pathname.startsWith('/admin/explorar/categorias/') ||
                      location.pathname.startsWith('/admin/explorar/documentos/'))) ||
                  (item.to === '/explorar' && location.pathname.startsWith('/categorias/')) ||
                  (item.to === '/admin/documentos' &&
                    location.pathname.startsWith('/admin/documentos/')) ||
                  (item.to === '/documentos' && location.pathname.startsWith('/documentos/'))
                    ? 'border border-blue-100 bg-blue-50 font-semibold text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 border-t border-stone-border p-3">
          <NavLink
            to="/perfil"
            onClick={() => setMenuOpen(false)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-blue-200 bg-blue-50 text-blue-700">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block truncate">{user?.name}</span>
              <span className="block text-xs capitalize text-ash-gray">{user?.role}</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => { void logout().catch(() => undefined) }}
            className="grid size-9 shrink-0 place-items-center rounded-md text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
              aria-hidden="true"
            >
              <path d="M11 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6" />
              <path d="M8 12h13m-5-5 5 5-5 5" />
            </svg>
          </button>
        </div>
      </aside>

      <main className="min-h-screen pt-16 lg:ml-64 lg:pt-0">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
