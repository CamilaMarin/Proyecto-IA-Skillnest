import type { ErrorResponse } from './types'

export type CodigoError =
  | 'entrada_invalida'
  | 'generacion_duracion_invalida'
  | 'generacion_fallida'
  | 'generacion_no_configurada'
  | 'sesion_no_encontrada'
  | 'red'
  | 'timeout'
  | 'desconocido'

export interface AppError {
  codigo: CodigoError
  mensaje: string
  campos?: Array<{ campo: string; problema: string }>
}

/** Mapea códigos de error de API y HTTP a mensajes amigables en español */
function mensajeAmigable(codigo: string, status?: number): string {
  if (codigo === 'entrada_invalida' || status === 422) {
    return 'Los datos del formulario no son válidos. Revisa los campos marcados.'
  }
  if (codigo === 'generacion_duracion_invalida') {
    return 'La duración o el tempo no están dentro del rango permitido.'
  }
  if (codigo === 'generacion_fallida' || status === 502) {
    return 'No fue posible generar la sesión. Inténtalo de nuevo en un momento.'
  }
  if (codigo === 'generacion_no_configurada' || status === 503) {
    return 'El servicio de generación no está disponible en este momento.'
  }
  if (status === 404) {
    return 'No se encontró el recurso solicitado.'
  }
  if (status === 400) {
    return 'La solicitud no es válida. Verifica los datos enviados.'
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}

export function normalizarError(error: unknown): AppError {
  // Error de red o timeout
  if (error instanceof TypeError) {
    return {
      codigo: 'red',
      mensaje: 'No fue posible conectar con el servidor. Verifica tu conexión.',
    }
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return {
      codigo: 'timeout',
      mensaje: 'La petición tardó demasiado y fue cancelada. Inténtalo de nuevo.',
    }
  }

  if (error instanceof ApiError) {
    // Un 422 con errores por campo usa el mensaje de validación general. Un 422
    // sin campos (p. ej. un bloqueo de seguridad) debe conservar el mensaje API.
    const mensaje = error.status === 422 && !error.campos?.length
      ? error.message
      : mensajeAmigable(error.codigo ?? '', error.status)
    return {
      codigo: (error.codigo as CodigoError) ?? 'desconocido',
      mensaje,
      campos: error.campos ?? undefined,
    }
  }

  return {
    codigo: 'desconocido',
    mensaje: 'Ocurrió un error inesperado.',
  }
}

/** Error interno que preserva el status HTTP y el body parseado */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly codigo: string | null,
    public readonly campos: ErrorResponse['campos'],
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
