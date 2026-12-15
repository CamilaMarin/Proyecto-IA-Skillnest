import { ApiError } from './errors'
import type {
  Ejercicio,
  Feedback,
  FeedbackRegistrado,
  HealthResponse,
  ListaSesionesResponse,
  ProgresoResponse,
  SesionGenerada,
  SesionGuardada,
  SolicitudGenerar,
  SolicitudGuardar,
} from './types'

const BASE = '/api/v1'
const TIMEOUT_MS = 60_000 // 60 s — generación RAG puede tardar

async function peticion<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(url, { ...init, signal: controller.signal })
  } catch (err) {
    clearTimeout(timer)
    throw err // TypeError de red — normalizarError lo captura
  }
  clearTimeout(timer)

  if (!response.ok) {
    let body: { codigo?: string; mensaje?: string; campos?: unknown; detail?: string } = {}
    try {
      body = await response.json()
    } catch {
      /* cuerpo no parseable */
    }
    const codigo = body.codigo ?? null
    const mensaje =
      body.mensaje ??
      (typeof body.detail === 'string' ? body.detail : `Error HTTP ${response.status}`)
    throw new ApiError(
      response.status,
      codigo,
      Array.isArray((body as { campos?: unknown }).campos)
        ? ((body as { campos: Array<{ campo: string; problema: string }> }).campos)
        : null,
      mensaje,
    )
  }

  return response.json() as Promise<T>
}

export const api = {
  health(): Promise<HealthResponse> {
    return peticion(`${BASE}/health`)
  },

  generarSesion(datos: SolicitudGenerar): Promise<SesionGenerada> {
    return peticion(`${BASE}/sessions/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    })
  },

  guardarSesion(datos: SolicitudGuardar): Promise<SesionGuardada> {
    return peticion(`${BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    })
  },

  listarSesiones(limit = 20): Promise<ListaSesionesResponse> {
    return peticion(`${BASE}/sessions?limit=${limit}`)
  },

  registrarFeedback(sessionId: string, datos: Feedback): Promise<FeedbackRegistrado> {
    return peticion(`${BASE}/sessions/${sessionId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    })
  },

  progreso(limit = 3): Promise<ProgresoResponse> {
    return peticion(`${BASE}/progress?limit=${limit}`)
  },
}

export type { Ejercicio }
