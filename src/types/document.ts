export type ProcessingStatus = 'pendiente' | 'procesando' | 'completado' | 'error'
export type DocumentStatus = 'activo' | 'inactivo'
export type CategoryStatus = 'activo' | 'inactivo'

export interface ThesisCategory {
  id: string
  name: string
  description: string
  count: number
  status: CategoryStatus
  modifiedAt: string
}

export interface ThesisDocument {
  id: string
  code: string
  title: string
  author: string
  category: string
  categoryId: string
  status: DocumentStatus
  processingState: 'Sin iniciar' | 'En cola' | 'Procesando' | 'Clasificado' | 'Con errores'
  modifiedAt: string
  publishedYear: number
  pages: number
  keywords: string[]
  summary: string
  pdfUrl?: string
}
