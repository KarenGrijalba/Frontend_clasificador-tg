import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

function Icon({ name }: { name: 'explore' | 'upload' | 'document' | 'category' | 'chat' | 'users' | 'menu' }) {
  const paths = {
    explore: 'M4 4h16v16H4z M8 8h8v8H8z',
    upload: 'M12 16V4m0 0L7 9m5-5 5 5M5 20h14',
    document: 'M7 3h7l4 4v14H7z M14 3v5h5',
    category: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    chat: 'M21 12a8 8 0 01-8 8H7l-4 2 1.5-5A8 8 0 1112 4h1a8 8 0 018 8z',
    users: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8zm7-7a4 4 0 010 7m3 10v-2a4 4 0 00-3-3.87',
    menu: 'M4 6h16M4 12h16M4 18h16',
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
      {name === 'explore' ? (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d={paths.explore} />
        </>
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
    <div className="min-h-screen bg-stone-canvas text-ink-black">
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center border-b border-stone-border bg-pure-white px-4 lg:hidden">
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
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col border-r border-stone-border bg-pure-white transition-transform lg:z-20 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center border-b border-stone-border px-5">
          <span className="text-sm font-medium leading-tight">
            Sistema de clasificación
            <br />
            de trabajos de grado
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
                    ? 'border border-stone-border bg-stone-canvas font-medium text-ink-black'
                    : 'text-warm-gray hover:bg-stone-canvas hover:text-ink-black'
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-stone-border p-3">
          <NavLink
            to="/perfil"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-warm-gray hover:bg-stone-canvas hover:text-ink-black"
          >
            <span className="grid size-7 place-items-center rounded-full border border-stone-border">
              <span className="size-3 rounded-full border border-warm-gray" />
            </span>
            <span className="min-w-0">
              <span className="block truncate">{user?.name}</span>
              <span className="block text-xs capitalize text-ash-gray">{user?.role}</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => { void logout().catch(() => undefined) }}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-warm-gray hover:bg-stone-canvas hover:text-ink-black"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="min-h-screen pt-16 lg:ml-64 lg:pt-0">
        <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
