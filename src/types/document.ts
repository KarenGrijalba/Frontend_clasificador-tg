export type ProcessingStatus =
  | 'Pendiente de procesamiento'
  | 'Extrayendo texto'
  | 'Clasificando'
  | 'Preprocesando'
  | 'Generando representación'
  | 'Procesado'
  | 'Error'
  | 'Estado desconocido'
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
  categoryIsPredicted?: boolean
  predictedCategoryId?: string
  browseCategory: string
  browseCategoryId: string
  predictedCategory?: string
  predictionConfidence?: number | null
  reviewSuggested?: boolean | null
  status: DocumentStatus
  processingState: ProcessingStatus
  modifiedAt: string
  uploadedAt?: string
  publishedYear: number
  pages: number
  keywords: string[]
  summary: string
  pdfUrl?: string
}

export interface ThesisPrediction {
  code: string
  predictedCategoryId: number
  predictedCategory: string
  model: string
  modelParameters: Record<string, unknown>
  probabilities: Record<string, number>
  confidence: number
  reviewThreshold: number
  reviewSuggested: boolean
  artifactHash: string | null
  classifiedAt: string
}
