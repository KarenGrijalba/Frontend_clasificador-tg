import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type UserRole = 'consultor' | 'administrador'
export type UserStatus = 'activo' | 'inactivo'

export interface AppUser {
  id: string
  code: string
  name: string
  email: string
  status: UserStatus
  role: UserRole
  createdAt: string
  modifiedAt: string
}

interface StoredUser extends AppUser {
  passwordSalt: string
  passwordHash: string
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
  users: AppUser[]
  login: (email: string, password: string) => Promise<UserRole>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  updateProfile: (name: string, email: string, password?: string) => Promise<void>
  createUser: (values: UserFormData) => Promise<void>
  updateUser: (id: string, values: UserFormData) => Promise<void>
  deactivateUser: (id: string) => void
}

const USERS_STORAGE_KEY = 'tg-classifier-users'
const SESSION_STORAGE_KEY = 'tg-classifier-current-user'
const EMAIL_PATTERN = /^[^\s@]+@correounivalle\.edu\.co$/i
const HASH_ITERATIONS = 310_000
const DEMO_ADMIN: StoredUser = {
  id: 'user-admin-demo',
  code: 'USR-0001',
  name: 'Administrador',
  email: 'admin@correounivalle.edu.co',
  status: 'activo',
  role: 'administrador',
  createdAt: '2026-11-18',
  modifiedAt: '2026-11-18',
  passwordSalt: '74672d64656d6f2d61646d696e2d7631',
  passwordHash: '9139d0a9863c38b15a6aceab16677ee5101f2bf2ffa976f5a7346718ed09cb10',
}

const AuthContext = createContext<AuthContextValue | null>(null)

function isStoredUser(value: unknown): value is StoredUser {
  if (!value || typeof value !== 'object') return false
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'string' &&
    typeof user.code === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    (user.status === 'activo' || user.status === 'inactivo') &&
    (user.role === 'consultor' || user.role === 'administrador') &&
    typeof user.createdAt === 'string' &&
    typeof user.modifiedAt === 'string' &&
    typeof user.passwordSalt === 'string' &&
    typeof user.passwordHash === 'string'
  )
}

function loadUsers(): StoredUser[] {
  const stored = localStorage.getItem(USERS_STORAGE_KEY)
  if (stored === null) return [DEMO_ADMIN]

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isStoredUser)) {
    throw new Error('No se pudo leer el listado local de usuarios.')
  }
  return parsed
}

function toAppUser({ passwordHash: _hash, passwordSalt: _salt, ...user }: StoredUser): AppUser {
  return user
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string): Uint8Array {
  return new Uint8Array(hex.match(/.{2}/g)?.map((byte) => Number.parseInt(byte, 16)) ?? [])
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  const saltBuffer = new ArrayBuffer(salt.byteLength)
  new Uint8Array(saltBuffer).set(salt)
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBuffer, iterations: HASH_ITERATIONS },
    key,
    256,
  )
  return bytesToHex(new Uint8Array(bits))
}

async function makePasswordCredentials(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return {
    passwordSalt: bytesToHex(salt),
    passwordHash: await hashPassword(password, salt),
  }
}

function currentDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new Error('Usa un correo con dominio @correounivalle.edu.co.')
  }
  return normalized
}

function getNextCode(users: StoredUser[]): string {
  const nextNumber =
    users.reduce((highest, user) => {
      const codeNumber = Number(user.code.replace(/\D/g, ''))
      return Number.isFinite(codeNumber) ? Math.max(highest, codeNumber) : highest
    }, 0) + 1
  return `USR-${String(nextNumber).padStart(4, '0')}`
}

function ensureUniqueEmail(users: StoredUser[], email: string, ignoredId?: string) {
  if (users.some((user) => user.id !== ignoredId && user.email === email)) {
    throw new Error('Ya existe una cuenta con ese correo.')
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [storedUsers, setStoredUsers] = useState<StoredUser[]>(loadUsers)
  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem(SESSION_STORAGE_KEY),
  )

  const users = useMemo(() => storedUsers.map(toAppUser), [storedUsers])
  const user = users.find((item) => item.id === currentUserId) ?? null

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(storedUsers))
  }, [storedUsers])

  useEffect(() => {
    if (user) {
      localStorage.setItem(SESSION_STORAGE_KEY, user.id)
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  }, [user])

  async function login(emailInput: string, password: string): Promise<UserRole> {
    const email = emailInput.trim().toLowerCase()
    const account = storedUsers.find((item) => item.email === email)
    if (!account || account.status !== 'activo') {
      throw new Error('Correo o contraseña incorrectos, o cuenta inactiva.')
    }
    const passwordHash = await hashPassword(password, hexToBytes(account.passwordSalt))
    if (passwordHash !== account.passwordHash) {
      throw new Error('Correo o contraseña incorrectos, o cuenta inactiva.')
    }
    setCurrentUserId(account.id)
    return account.role
  }

  async function addAccount(values: UserFormData, role: UserRole = values.role) {
    const name = values.name.trim()
    const email = normalizeEmail(values.email)
    if (!name) throw new Error('Ingresa el nombre del usuario.')
    if (values.password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.')
    }
    ensureUniqueEmail(storedUsers, email)
    const credentials = await makePasswordCredentials(values.password)
    const createdAt = currentDate()
    const account: StoredUser = {
      id: crypto.randomUUID(),
      code: getNextCode(storedUsers),
      name,
      email,
      status: values.status,
      role,
      createdAt,
      modifiedAt: createdAt,
      ...credentials,
    }
    setStoredUsers((current) => [...current, account])
    return account
  }

  async function register(name: string, email: string, password: string) {
    const account = await addAccount(
      { name, email, password, status: 'activo', role: 'consultor' },
      'consultor',
    )
    setCurrentUserId(account.id)
  }

  function logout() {
    setCurrentUserId(null)
  }

  async function updateProfile(nameInput: string, emailInput: string, password?: string) {
    if (!user) throw new Error('Inicia sesión para editar tu perfil.')
    const name = nameInput.trim()
    const email = normalizeEmail(emailInput)
    if (!name) throw new Error('Ingresa tu nombre.')
    ensureUniqueEmail(storedUsers, email, user.id)

    let credentials: Pick<StoredUser, 'passwordSalt' | 'passwordHash'> | undefined
    if (password) {
      if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.')
      credentials = await makePasswordCredentials(password)
    }

    setStoredUsers((current) =>
      current.map((account) =>
        account.id === user.id
          ? {
              ...account,
              name,
              email,
              modifiedAt: currentDate(),
              ...(credentials ?? {}),
            }
          : account,
      ),
    )
  }

  async function createUser(values: UserFormData) {
    await addAccount(values)
  }

  async function updateUser(id: string, values: UserFormData) {
    const existing = storedUsers.find((item) => item.id === id)
    if (!existing) throw new Error('No se encontró el usuario que intentas editar.')
    if (id === currentUserId && values.status === 'inactivo') {
      throw new Error('No puedes inactivar la cuenta con la que iniciaste sesión.')
    }

    const name = values.name.trim()
    const email = normalizeEmail(values.email)
    if (!name) throw new Error('Ingresa el nombre del usuario.')
    ensureUniqueEmail(storedUsers, email, id)

    let credentials: Pick<StoredUser, 'passwordSalt' | 'passwordHash'> | undefined
    if (values.password) {
      if (values.password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.')
      credentials = await makePasswordCredentials(values.password)
    }

    setStoredUsers((current) =>
      current.map((account) =>
        account.id === id
          ? {
              ...account,
              name,
              email,
              status: values.status,
              role: values.role,
              modifiedAt: currentDate(),
              ...(credentials ?? {}),
            }
          : account,
      ),
    )
  }

  function deactivateUser(id: string) {
    if (id === currentUserId) throw new Error('No puedes inactivar la cuenta con la que iniciaste sesión.')
    setStoredUsers((current) =>
      current.map((account) =>
        account.id === id && account.status !== 'inactivo'
          ? { ...account, status: 'inactivo', modifiedAt: currentDate() }
          : account,
      ),
    )
  }

  const value: AuthContextValue = {
    user,
    users,
    login,
    register,
    logout,
    updateProfile,
    createUser,
    updateUser,
    deactivateUser,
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
