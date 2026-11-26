export const API_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:8000'

export const BOTPRESS_CLIENT_ID =
  import.meta.env.VITE_BOTPRESS_CLIENT_ID?.trim() ?? ''
