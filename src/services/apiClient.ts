import { API_URL } from '../config/env'

export const ACCESS_TOKEN_KEY = 'tg-classifier-access-token'
export const AUTH_SESSION_EXPIRED_EVENT = 'auth:session-expired'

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

function bearerToken(headers: Headers): string | null {
  const authorization = headers.get('Authorization')
  const match = authorization?.match(/^Bearer\s+(.+)$/i)
  return match?.[1] ?? null
}

function isPublicEndpoint(path: string): boolean {
  const pathname = path.split('?', 1)[0]
  return pathname === '/auth/login' || pathname === '/usuarios/registro'
}

async function checkResponse(
  response: Response,
  requestToken: string | null,
): Promise<void> {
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
  if (
    response.status === 401
    && requestToken
    && getAccessToken() === requestToken
  ) {
    clearAccessToken()
    message = 'Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente.'
    window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
  }
  throw new ApiError(message, response.status)
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const headers = requestHeaders(init)
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
  })

  await checkResponse(
    response,
    isPublicEndpoint(path) ? null : bearerToken(headers),
  )
  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}

export async function apiRequestBlob(path: string): Promise<Blob> {
  const headers = requestHeaders()
  const response = await fetch(`${API_URL}${path}`, {
    headers,
  })
  await checkResponse(response, bearerToken(headers))
  return response.blob()
}

export function apiUpload<T>(
  path: string,
  body: FormData,
  onProgress?: (percentage: number) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const token = getAccessToken()
    xhr.open('POST', `${API_URL}${path}`)
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onerror = () => reject(new ApiError('No se pudo conectar con el servidor.', 0))
    xhr.onabort = () => reject(new ApiError('La carga fue cancelada.', 0))
    xhr.onload = () => {
      let payload: unknown
      try {
        payload = JSON.parse(xhr.responseText)
      } catch {
        if (xhr.status >= 200 && xhr.status < 300) {
          reject(new ApiError('El servidor devolvió una respuesta inválida.', xhr.status))
          return
        }
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        let message = `Error ${xhr.status}: ${xhr.statusText}`
        if (
          payload
          && typeof payload === 'object'
          && 'detail' in payload
        ) {
          const detail = payload.detail
          message = typeof detail === 'string' ? detail : JSON.stringify(detail)
        }
        if (xhr.status === 401 && token && getAccessToken() === token) {
          clearAccessToken()
          message = 'Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente.'
          window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
        }
        reject(new ApiError(message, xhr.status))
        return
      }

      resolve(payload as T)
    }
    xhr.send(body)
  })
}
