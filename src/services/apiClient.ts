import { API_URL } from '../config/env'

export const ACCESS_TOKEN_KEY = 'tg-classifier-access-token'

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY)
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
}

function requestHeaders(init?: RequestInit): Headers {
  const headers = new Headers(init?.headers)
  const token = getAccessToken()

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  return headers
}

async function checkResponse(response: Response): Promise<void> {
  if (response.ok) return

  let message = `Error ${response.status}: ${response.statusText}`
  try {
    const body: unknown = await response.json()
    if (body && typeof body === 'object' && 'detail' in body) {
      const detail = body.detail
      message = typeof detail === 'string' ? detail : JSON.stringify(detail)
    }
  } catch {
    if (response.status === 401) {
      message = 'La sesión expiró. Inicia sesión nuevamente.'
    }
  }
  throw new ApiError(message, response.status)
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: requestHeaders(init),
  })

  await checkResponse(response)
  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}

export async function apiRequestBlob(path: string): Promise<Blob> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: requestHeaders(),
  })
  await checkResponse(response)
  return response.blob()
}
