import type { ThesisCategory, ThesisDocument } from '../types/document'
import { apiRequest } from './apiClient'

interface ApiDocument {
  codigo: string
  nombre_original: string
  titulo: string | null
  autores: string[]
  anio_publicacion: number | null
  palabras_clave: string[]
  cantidad_paginas: number | null
  estado: string
  etapa_procesamiento: string | null
  error_procesamiento: string | null
  fecha_actualizacion: string
  activo: boolean
  pdf_url: string | null
  categoria_id: number | null
  categoria_nombre: string | null
}

interface ApiCategory {
  id: number
  nombre: string
  descripcion: string
  activo?: boolean
  cantidad_documentos: number
  fecha_actualizacion?: string
}

function mapDocument(document: ApiDocument): ThesisDocument {
  const stage = document.etapa_procesamiento?.toLowerCase() ?? ''
  const processingState: ThesisDocument['processingState'] =
    document.error_procesamiento || document.estado === 'error'
      ? 'Con errores'
      : document.estado === 'completado'
        ? 'Clasificado'
        : !stage
          ? 'Sin iniciar'
          : document.estado === 'pendiente'
            ? 'En cola'
            : 'Procesando'
  return {
    id: document.codigo,
    code: document.codigo,
    title: document.titulo || document.nombre_original,
    author: document.autores.join(', '),
    category: document.categoria_nombre ?? 'Sin categoría',
    categoryId: document.categoria_id === null ? '' : String(document.categoria_id),
    status: document.activo ? 'activo' : 'inactivo',
    processingState,
    modifiedAt: document.fecha_actualizacion.slice(0, 10),
    publishedYear: document.anio_publicacion ?? 0,
    pages: document.cantidad_paginas ?? 0,
    keywords: document.palabras_clave,
    summary: '',
    pdfUrl: document.pdf_url ?? undefined,
  }
}

function mapCategory(category: ApiCategory): ThesisCategory {
  return {
    id: String(category.id),
    name: category.nombre,
    description: category.descripcion,
    count: category.cantidad_documentos,
    status: category.activo === false ? 'inactivo' : 'activo',
    modifiedAt: category.fecha_actualizacion?.slice(0, 10) ?? '',
  }
}

function queryString(params: Record<string, string | number | boolean | undefined>): string {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  const serialized = query.toString()
  return serialized ? `?${serialized}` : ''
}

export async function searchDocuments(
  query = '',
  categoryId?: string,
): Promise<ThesisDocument[]> {
  const response = await apiRequest<{ documentos: ApiDocument[] }>(
    `/documentos${queryString({ q: query.trim() || undefined, categoria_id: categoryId ? Number(categoryId) : undefined, por_pagina: 100 })}`,
  )
  return response.documentos.map(mapDocument)
}

export async function getDocument(code: string): Promise<ThesisDocument> {
  const document = await apiRequest<ApiDocument>(`/documentos/${encodeURIComponent(code)}`)
  return mapDocument(document)
}

export async function getCategories(): Promise<ThesisCategory[]> {
  const response = await apiRequest<ApiCategory[]>('/categorias/activas')
  return response.map(mapCategory)
}

export async function getAdminCategories(): Promise<ThesisCategory[]> {
  const response = await apiRequest<{ categorias: ApiCategory[] }>(
    '/categorias?incluir_inactivas=true&por_pagina=100',
  )
  return response.categorias.map(mapCategory)
}

export async function getAdminDocuments(
  query: string,
  categoryId: string,
  status: string,
): Promise<ThesisDocument[]> {
  const endpoint = query.trim()
    ? `/admin/documentos/buscar${queryString({
        q: query.trim(),
        categoria_id: categoryId ? Number(categoryId) : undefined,
        activo: status === 'activo' ? true : status === 'inactivo' ? false : undefined,
        por_pagina: 100,
      })}`
    : `/admin/documentos${queryString({
        categoria_id: categoryId ? Number(categoryId) : undefined,
        por_pagina: 100,
      })}`
  const response = await apiRequest<{ documentos: ApiDocument[] }>(endpoint)
  const documents = response.documentos.map(mapDocument)
  return status ? documents.filter((document) => document.status === status) : documents
}

export async function uploadDocuments(files: File[]): Promise<{
  mensaje: string
  exitosos: number
  fallidos: number
  resultados: Array<{ archivo: string; exito: boolean; error?: string }>
}> {
  const body = new FormData()
  files.forEach((file) => body.append('archivo', file))
  return apiRequest('/documentos', { method: 'POST', body })
}

export async function saveDocument(document: ThesisDocument): Promise<void> {
  await apiRequest(`/documentos/${encodeURIComponent(document.code)}`, {
    method: 'PATCH',
    body: JSON.stringify({
      titulo: document.title,
      autores: document.author.split(',').map((author) => author.trim()).filter(Boolean),
      anio_publicacion: document.publishedYear || null,
      palabras_clave: document.keywords,
    }),
  })
  await apiRequest(`/documentos/${encodeURIComponent(document.code)}/categoria`, {
    method: 'PATCH',
    body: JSON.stringify({
      categoria_id: document.categoryId ? Number(document.categoryId) : null,
    }),
  })
}

export async function setDocumentActive(code: string, active: boolean): Promise<void> {
  await apiRequest(
    `/documentos/${encodeURIComponent(code)}${active ? '/reactivar' : '/inactivar'}`,
    { method: active ? 'POST' : 'DELETE' },
  )
}

export async function saveCategory(
  category: Pick<ThesisCategory, 'name' | 'description'>,
  id?: string,
): Promise<void> {
  await apiRequest(id ? `/categorias/${id}` : '/categorias', {
    method: id ? 'PATCH' : 'POST',
    body: JSON.stringify({ nombre: category.name, descripcion: category.description }),
  })
}

export async function setCategoryActive(id: string, active: boolean): Promise<void> {
  await apiRequest(
    `/categorias/${id}${active ? '/reactivar' : '/inactivar'}`,
    { method: active ? 'POST' : 'DELETE' },
  )
}
