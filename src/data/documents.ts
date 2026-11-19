import type { ThesisDocument } from '../types/document'
import type { ThesisCategory } from '../types/document'

export const categories: ThesisCategory[] = [
  { id: 'ia', name: 'Inteligencia Artificial', count: 24, description: 'Aprendizaje automático, redes neuronales y sistemas inteligentes.', status: 'activo', modifiedAt: '2025-11-18' },
  { id: 'software', name: 'Ingeniería de Software', count: 18, description: 'Arquitectura, calidad, metodologías y procesos de desarrollo.', status: 'activo', modifiedAt: '2025-08-22' },
  { id: 'datos', name: 'Ciencia de Datos', count: 21, description: 'Análisis, minería de datos y visualización de información.', status: 'activo', modifiedAt: '2025-06-07' },
  { id: 'seguridad', name: 'Ciberseguridad', count: 12, description: 'Protección de sistemas, redes y datos.', status: 'activo', modifiedAt: '2025-05-14' },
]

export const documents: ThesisDocument[] = [
  {
    id: 'sistema-clasificacion-documentos',
    code: 'TG-2025-001',
    title: 'Sistema de clasificación automática de documentos académicos',
    author: 'Valentina Rodríguez',
    category: 'Inteligencia Artificial',
    categoryId: 'ia',
    status: 'activo',
    processingState: 'Clasificado',
    modifiedAt: '2025-11-18',
    publishedYear: 2025,
    pages: 86,
    keywords: ['clasificación automática', 'procesamiento de lenguaje natural', 'documentos académicos'],
    summary: 'Propuesta de un sistema para clasificar automáticamente documentos académicos mediante técnicas de procesamiento de lenguaje natural.',
  },
  {
    id: 'arquitectura-microservicios',
    code: 'TG-2024-014',
    title: 'Arquitectura de microservicios para gestión universitaria',
    author: 'Juan Sebastián Pérez',
    category: 'Ingeniería de Software',
    categoryId: 'software',
    status: 'activo',
    processingState: 'Clasificado',
    modifiedAt: '2024-09-12',
    publishedYear: 2024,
    pages: 104,
    keywords: ['microservicios', 'arquitectura de software', 'sistemas universitarios'],
    summary: 'Diseño de una arquitectura de microservicios para apoyar la gestión de procesos universitarios.',
  },
  {
    id: 'deteccion-anomalias-red',
    code: 'TG-2025-023',
    title: 'Detección de anomalías en tráfico de red',
    author: 'Laura Gómez',
    category: 'Ciberseguridad',
    categoryId: 'seguridad',
    status: 'inactivo',
    processingState: 'Procesando',
    modifiedAt: '2025-10-03',
    publishedYear: 2025,
    pages: 72,
    keywords: ['ciberseguridad', 'detección de anomalías', 'tráfico de red'],
    summary: 'Métodos para identificar comportamientos anómalos en el tráfico de una red de datos.',
  },
]
