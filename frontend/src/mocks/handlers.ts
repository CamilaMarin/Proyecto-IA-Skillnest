import { http, HttpResponse } from 'msw'
import {
  SESION_CON_FUENTES,
  SESION_GUARDADA,
  REGISTRO_PROGRESO,
} from './fixtures'

export const handlers = [
  http.get('/api/v1/health', () => {
    return HttpResponse.json({ estado: 'disponible' })
  }),

  http.post('/api/v1/sessions/generate', () => {
    return HttpResponse.json(SESION_CON_FUENTES)
  }),

  http.post('/api/v1/sessions', () => {
    return HttpResponse.json(SESION_GUARDADA, { status: 201 })
  }),

  http.get('/api/v1/sessions', () => {
    return HttpResponse.json({ sesiones: [SESION_GUARDADA] })
  }),

  http.post('/api/v1/sessions/:session_id/feedback', () => {
    return HttpResponse.json(
      {
        id: 'baf3d247-f218-4530-905f-3d0c54a8fca5',
        session_id: SESION_GUARDADA.id,
        creado_en: '2026-12-02T12:10:00+00:00',
        completada: true,
        dificultad_percibida: 3,
        comentario: null,
      },
      { status: 201 },
    )
  }),

  http.get('/api/v1/progress', () => {
    return HttpResponse.json({ registros: [REGISTRO_PROGRESO] })
  }),
]
