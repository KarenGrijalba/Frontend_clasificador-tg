import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  AUTH_SESSION_EXPIRED_EVENT,
  ApiError,
  apiRequest,
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../services/apiClient'
import { useQueryClient } from '@tanstack/react-query'
import { toDateInputValue } from '../utils/date'

export type UserRole = 'consultor' | 'administrador'
export type UserStatus = 'activo' | 'inactivo'

export interface AppUser {
  id: string
  name: string
  email: string
  status: UserStatus
  role: UserRole
  createdAt: string
  modifiedAt: string
}

interface ApiUser {
  id: number
  nombre: string
  correo: string
  rol: UserRole
  activo: boolean
  fecha_creacion: string
  fecha_actualizacion: string
}

export interface UserFormData {
  name: string
  email: string
  password: string
  status: UserStatus
  role: UserRole
}

interface AuthContextValue {
  user: AppUser | null
  loading: boolean
  sessionError: string | null
  users: AppUser[]
  usersLoaded: boolean
  login: (email: string, password: string) => Promise<UserRole>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (name: string, email: string, password?: string) => Promise<void>
  createUser: (values: UserFormData) => Promise<void>
  updateUser: (id: string, values: UserFormData) => Promise<void>
  deactivateUser: (id: string) => Promise<void>
  loadUsers: () => Promise<void>
}

const EMAIL_PATTERN = /^[^\s@]+@correounivalle\.edu\.co$/i

const AuthContext = createContext<AuthContextValue | null>(null)

function toAppUser(user: ApiUser): AppUser {
  return {
    id: String(user.id),
    name: user.nombre,
    email: user.correo,
    status: user.activo ? 'activo' : 'inactivo',
    role: user.rol,
    createdAt: toDateInputValue(user.fecha_creacion),
    modifiedAt: toDateInputValue(user.fecha_actualizacion),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AppUser | null>(null)
  const [users, setUsers] = useState<AppUser[]>([])
  const [usersLoaded, setUsersLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    function handleSessionExpired() {
      clearAccessToken()
      setUser(null)
      setUsers([])
      setUsersLoaded(false)
      setSessionError('Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente.')
      queryClient.clear()
    }

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)
    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired)
    }
  }, [queryClient])

  useEffect(() => {
    if (!getAccessToken()) {
      setLoading(false)
      return
    }
    apiRequest<ApiUser>('/auth/me')
      .then((response) => setUser(toAppUser(response)))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          clearAccessToken()
          setSessionError(error.message)
          return
        }
        setSessionError('No se pudo verificar la sesión. Confirma que el backend esté disponible.')
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(emailInput: string, password: string): Promise<UserRole> {
    const result = await apiRequest<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: emailInput.trim(), contraseña: password }),
    })
    setAccessToken(result.access_token)
    try {
      const account = await apiRequest<ApiUser>('/auth/me')
      const appUser = toAppUser(account)
      setUser(appUser)
      setSessionError(null)
      return appUser.role
    } catch (error) {
      clearAccessToken()
      throw error
    }
  }

  async function register(name: string, email: string, password: string) {
    await apiRequest<ApiUser>('/usuarios/registro', {
      method: 'POST',
      body: JSON.stringify({
        nombre: name.trim(),
        correo: email.trim(),
        contraseña: password,
      }),
    })
    await login(email, password)
  }

  async function logout() {
    try {
      if (getAccessToken()) await apiRequest('/auth/logout', { method: 'POST' })
    } catch (error) {
      setSessionError(
        error instanceof Error ? error.message : 'No se pudo cerrar la sesión en el servidor.',
      )
      throw error
    } finally {
      clearAccessToken()
      setUser(null)
      setUsers([])
      setUsersLoaded(false)
      queryClient.clear()
    }
  }

  async function updateProfile(nameInput: string, emailInput: string, password?: string) {
    if (!user) throw new Error('Inicia sesión para editar tu perfil.')
    const changes: Record<string, string> = {
      nombre: nameInput.trim(),
      correo: emailInput.trim(),
    }
    if (password) changes.contraseña = password
    const updated = await apiRequest<ApiUser>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(changes),
    })
    setUser(toAppUser(updated))
  }

  async function createUser(values: UserFormData) {
    const created = await apiRequest<ApiUser>('/usuarios', {
      method: 'POST',
      body: JSON.stringify({
        nombre: values.name.trim(),
        correo: values.email.trim(),
        contraseña: values.password,
        rol: values.role,
      }),
    })
    setUsers((current) => [...current, toAppUser(created)])
  }

  async function updateUser(id: string, values: UserFormData) {
    const existing = users.find((account) => account.id === id)
    if (existing?.status === 'inactivo' && values.status === 'inactivo') {
      throw new Error('Reactiva la cuenta antes de editar sus datos.')
    }
    const changes: Record<string, string> = {
      nombre: values.name.trim(),
      correo: values.email.trim(),
      rol: values.role,
    }
    if (values.password) changes.contraseña = values.password
    if (existing?.status === 'inactivo') {
      await apiRequest(`/usuarios/${id}/reactivar`, { method: 'POST' })
    }
    const updated = await apiRequest<ApiUser>(`/usuarios/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    })
    if (values.status === 'inactivo') {
      await apiRequest(`/usuarios/${id}`, { method: 'DELETE' })
    }
    const appUser = toAppUser(updated)
    setUsers((current) =>
      current.map((account) =>
        account.id === id
          ? { ...appUser, status: values.status }
          : account,
      ),
    )
  }

  async function deactivateUser(id: string) {
    await apiRequest(`/usuarios/${id}`, { method: 'DELETE' })
    await loadUsers()
  }

  const loadUsers = useCallback(async () => {
    const pageSize = 100
    const firstPage = await apiRequest<{
      total: number
      usuarios: ApiUser[]
    }>(`/usuarios?incluir_inactivos=true&pagina=1&por_pagina=${pageSize}`)
    const remainingPages = await Promise.all(
      Array.from(
        { length: Math.ceil(firstPage.total / pageSize) - 1 },
        (_, index) =>
          apiRequest<{ usuarios: ApiUser[] }>(
            `/usuarios?incluir_inactivos=true&pagina=${index + 2}&por_pagina=${pageSize}`,
          ),
      ),
    )
    setUsers(
      [...firstPage.usuarios, ...remainingPages.flatMap((page) => page.usuarios)]
        .map(toAppUser),
    )
    setUsersLoaded(true)
  }, [])

  const value: AuthContextValue = {
    user,
    loading,
    sessionError,
    users,
    usersLoaded,
    login,
    register,
    logout,
    updateProfile,
    createUser,
    updateUser,
    deactivateUser,
    loadUsers,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.')
  return context
}

export function isInstitutionalEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim())
}
