import type { ThesisCategory, ThesisDocument, ThesisPrediction } from '../types/document'
import { apiRequest, apiUpload } from './apiClient'
import { toDateInputValue } from '../utils/date'

interface ApiDocument {
  codigo: string
  nombre_original: string
  titulo: string | null
  resumen: string | null
  autores: string[]
  anio_publicacion: number | null
  palabras_clave: string[]
  cantidad_paginas: number | null
  estado: string
  etapa_procesamiento: string | null
  error_procesamiento: string | null
  fecha_carga: string
  fecha_actualizacion: string
  activo: boolean
  pdf_url: string | null
  categoria_id: number | null
  categoria_nombre: string | null
  categoria_es_predicha?: boolean
  categoria_predicha_id?: number | null
  categoria_predicha_nombre?: string | null
  confianza?: number | null
  sugerencia_revision?: boolean | null
}

export interface AdminDocumentsResult {
  documents: ThesisDocument[]
  total: number
  page: number
  pageSize: number
}

interface ApiPrediction {
  codigo: string
  categoria_predicha_id: number
  categoria_predicha_nombre: string
  modelo: string
  parametros_modelo: Record<string, unknown>
  probabilidades: Record<string, number>
  confianza: number
  umbral_revision: number
  sugerencia_revision: boolean
  hash_artefacto: string | null
  fecha_clasificacion: string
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
  const processingStages: Record<string, ThesisDocument['processingState']> = {
    validacion: 'Validando',
    extraccion: 'Extrayendo texto',
    clasificacion: 'Clasificando',
    representacion: 'Generando representación',
  }
  let processingState: ThesisDocument['processingState'] = 'Estado desconocido'
  if (document.estado === 'processed') {
    processingState = 'Procesado'
  } else if (document.estado === 'error' || document.error_procesamiento) {
    processingState = 'Error'
  } else if (stage === 'validacion') {
    processingState = 'Validando'
  } else if (document.estado === 'uploaded') {
    processingState = 'Pendiente de procesamiento'
  } else if (document.estado === 'processing' || document.estado === 'procesando') {
    processingState = processingStages[stage] ?? 'Estado desconocido'
  }
  return {
    id: document.codigo,
    code: document.codigo,
    title: document.titulo || document.nombre_original,
    summary: document.resumen ?? '',
    author: document.autores.join(', '),
    category: document.categoria_nombre ?? 'Sin categoría',
    categoryId: document.categoria_id === null ? '' : String(document.categoria_id),
    categoryIsPredicted: document.categoria_es_predicha ?? false,
    predictedCategoryId: document.categoria_predicha_id == null
      ? undefined
      : String(document.categoria_predicha_id),
    browseCategory:
      document.categoria_id === null
        ? document.categoria_predicha_nombre ?? document.categoria_nombre ?? 'Sin categoría'
        : document.categoria_nombre ?? 'Sin categoría',
    browseCategoryId:
      document.categoria_id === null
        ? document.categoria_predicha_id == null
          ? ''
          : String(document.categoria_predicha_id)
        : String(document.categoria_id),
    predictedCategory: document.categoria_predicha_nombre ?? undefined,
    predictionConfidence: document.confianza,
    reviewSuggested: document.sugerencia_revision,
    status: document.activo ? 'activo' : 'inactivo',
    processingState,
    modifiedAt: toDateInputValue(document.fecha_actualizacion),
    uploadedAt: document.fecha_carga,
    publishedYear: document.anio_publicacion ?? 0,
    pages: document.cantidad_paginas ?? 0,
    keywords: document.palabras_clave,
    pdfUrl: document.pdf_url ?? undefined,
  }
}

function mapPrediction(prediction: ApiPrediction): ThesisPrediction {
  return {
    code: prediction.codigo,
    predictedCategoryId: prediction.categoria_predicha_id,
    predictedCategory: prediction.categoria_predicha_nombre,
    model: prediction.modelo,
    modelParameters: prediction.parametros_modelo,
    probabilities: prediction.probabilidades,
    confidence: prediction.confianza,
    reviewThreshold: prediction.umbral_revision,
    reviewSuggested: prediction.sugerencia_revision,
    artifactHash: prediction.hash_artefacto,
    classifiedAt: prediction.fecha_clasificacion,
  }
}

function mapCategory(category: ApiCategory): ThesisCategory {
  return {
    id: String(category.id),
    name: category.nombre,
    description: category.descripcion,
    count: category.cantidad_documentos,
    status: category.activo === false ? 'inactivo' : 'activo',
    modifiedAt: category.fecha_actualizacion
      ? toDateInputValue(category.fecha_actualizacion)
      : '',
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

export async function getDocumentPrediction(code: string): Promise<ThesisPrediction> {
  const prediction = await apiRequest<ApiPrediction>(
    `/admin/documentos/${encodeURIComponent(code)}/prediccion`,
  )
  return mapPrediction(prediction)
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
  page = 1,
  pageSize = 100,
  sort: 'codigo' | 'fecha_carga' = 'codigo',
): Promise<AdminDocumentsResult> {
  const endpoint = query.trim()
    ? `/admin/documentos/buscar${queryString({
        q: query.trim(),
        categoria_id: categoryId ? Number(categoryId) : undefined,
        activo: status === 'activo' ? true : status === 'inactivo' ? false : undefined,
        pagina: page,
        por_pagina: pageSize,
      })}`
    : `/admin/documentos${queryString({
        categoria_id: categoryId ? Number(categoryId) : undefined,
        activo: status === 'activo' ? true : status === 'inactivo' ? false : undefined,
        pagina: page,
        por_pagina: pageSize,
        orden: sort,
      })}`
  const response = await apiRequest<{
    documentos: ApiDocument[]
    total: number
    pagina: number
    por_pagina: number
  }>(endpoint)
  return {
    documents: response.documentos.map(mapDocument),
    total: response.total,
    page: response.pagina,
    pageSize: response.por_pagina,
  }
}

export interface UploadDocumentsResponse {
  mensaje: string
  total: number
  exitosos: number
  fallidos: number
  resultados: Array<{
    archivo: string
    exito: boolean
    id_documento?: string
    error?: string
    etapa_fallida?: string
    id_documento_existente?: string
    datos_parciales_guardados?: boolean
  }>
}

export interface UploadFileProgress {
  archivo: string
  id_documento?: string
  estado: ThesisDocument['processingState']
  error?: string
  enviando?: boolean
}

interface UploadStartResponse {
  mensaje: string
  total: number
  aceptados: number
  fallidos: number
  resultados: Array<{
    archivo: string
    aceptado: boolean
    id_documento?: string
    error?: string
    etapa_fallida?: string
    id_documento_existente?: string
  }>
}

interface ApiProcessingStatus {
  codigo: string
  estado: string
  etapa_procesamiento: string | null
  error_procesamiento: string | null
}

function mapProcessingState(
  status: string,
  stage: string | null,
  error: string | null,
): ThesisDocument['processingState'] {
  const stages: Record<string, ThesisDocument['processingState']> = {
    validacion: 'Validando',
    extraccion: 'Extrayendo texto',
    clasificacion: 'Clasificando',
    representacion: 'Generando representación',
  }
  if (status === 'processed') return 'Procesado'
  if (status === 'error' || error) return 'Error'
  if (stage?.toLowerCase() === 'validacion') return 'Validando'
  if (status === 'uploaded') return 'Pendiente de procesamiento'
  if (status === 'processing' || status === 'procesando') {
    return stages[stage?.toLowerCase() ?? ''] ?? 'Estado desconocido'
  }
  return 'Estado desconocido'
}

export async function uploadDocuments(
  files: File[],
  onProgress?: (percentage: number) => void,
  onProcessingProgress?: (progress: UploadFileProgress[]) => void,
): Promise<UploadDocumentsResponse> {
  const body = new FormData()
  files.forEach((file) => body.append('archivo', file))
  const started = await apiUpload<UploadStartResponse>(
    '/documentos/cargas',
    body,
    onProgress,
  )

  const outcomes: UploadDocumentsResponse['resultados'] = started.resultados.map((result) => ({
    archivo: result.archivo,
    exito: false,
    id_documento: result.id_documento,
    error: result.error,
    etapa_fallida: result.etapa_fallida,
    id_documento_existente: result.id_documento_existente,
  }))
  const fileByCode = new Map<string, string>()
  for (const result of started.resultados) {
    if (result.aceptado && result.id_documento) {
      fileByCode.set(result.id_documento, result.archivo)
    }
  }
  const latest = new Map<string, UploadFileProgress>()

  for (const result of started.resultados) {
    if (result.aceptado && result.id_documento) {
      latest.set(result.id_documento, {
        archivo: result.archivo,
        id_documento: result.id_documento,
        estado: 'Pendiente de procesamiento',
      })
    } else {
      latest.set(result.archivo, {
        archivo: result.archivo,
        id_documento: result.id_documento_existente,
        estado: 'Error',
        error: result.error,
      })
    }
  }
  onProcessingProgress?.([...latest.values()])

  const pendingCodes = new Set(fileByCode.keys())
  const processingDeadline = Date.now() + 15 * 60 * 1000
  while (pendingCodes.size > 0) {
    if (Date.now() >= processingDeadline) {
      throw new Error(
        'El procesamiento sigue en curso después de 15 minutos. Revisa el estado de los documentos en la sección Documentos.',
      )
    }
    const codes = [...pendingCodes]
    const statusResponses = await Promise.all(
      Array.from({ length: Math.ceil(codes.length / 50) }, (_, index) => {
        const batch = codes.slice(index * 50, (index + 1) * 50)
        const query = new URLSearchParams()
        batch.forEach((code) => query.append('codigos', code))
        return apiRequest<ApiProcessingStatus[]>(
          `/admin/documentos/estado-procesamiento?${query.toString()}`,
        )
      }),
    )
    const statuses = statusResponses.flat()
    const statusesByCode = new Map(statuses.map((status) => [status.codigo, status]))

    for (const code of codes) {
      const status = statusesByCode.get(code)
      if (!status) {
        pendingCodes.delete(code)
        latest.set(code, {
          archivo: fileByCode.get(code) ?? code,
          id_documento: code,
          estado: 'Error',
          error: 'El backend no devolvió el estado del documento.',
        })
        continue
      }

      const processingState = mapProcessingState(
        status.estado,
        status.etapa_procesamiento,
        status.error_procesamiento,
      )
      latest.set(code, {
        archivo: fileByCode.get(code) ?? code,
        id_documento: code,
        estado: processingState,
        error: status.error_procesamiento ?? undefined,
      })
      if (processingState === 'Procesado' || processingState === 'Error') {
        pendingCodes.delete(code)
        const result = outcomes.find((item) => item.id_documento === code)
        if (result) {
          result.exito = processingState === 'Procesado'
          result.etapa_fallida = processingState === 'Error'
            ? status.etapa_procesamiento ?? undefined
            : undefined
          result.error = status.error_procesamiento ?? undefined
          result.datos_parciales_guardados = processingState === 'Error'
        }
      }
    }

    onProcessingProgress?.([...latest.values()])
    if (pendingCodes.size > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, 1000))
    }
  }

  return {
    mensaje: started.mensaje,
    total: outcomes.length,
    exitosos: outcomes.filter((result) => result.exito).length,
    fallidos: outcomes.filter((result) => !result.exito).length,
    resultados: outcomes,
  }
}

export async function saveDocument(document: ThesisDocument): Promise<void> {
  await apiRequest(`/documentos/${encodeURIComponent(document.code)}`, {
    method: 'PATCH',
    body: JSON.stringify({
      titulo: document.title,
      resumen: document.summary,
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

export async function assignDocumentCategory(
  code: string,
  categoryId: string,
): Promise<ThesisDocument> {
  const document = await apiRequest<ApiDocument>(
    `/documentos/${encodeURIComponent(code)}/categoria`,
    {
      method: 'PATCH',
      body: JSON.stringify({ categoria_id: categoryId ? Number(categoryId) : null }),
    },
  )
  return mapDocument(document)
}

export async function reprocessDocument(code: string): Promise<void> {
  const response = await apiRequest<{ exito: boolean; mensaje: string; error?: string }>(
    `/documentos/${encodeURIComponent(code)}/reprocesar`,
    { method: 'POST' },
  )
  if (!response.exito) {
    throw new Error(response.error ?? response.mensaje)
  }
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
