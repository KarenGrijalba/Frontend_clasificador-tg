export type ProcessingStatus = 'pendiente' | 'procesando' | 'completado' | 'error'

export interface ThesisDocument {
  id: string
  title: string
  author: string
  category: string
  status: ProcessingStatus
  publishedYear: number
  pdfUrl?: string
}
