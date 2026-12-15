import type {
  SesionGenerada,
  SesionGuardada,
  RegistroProgreso,
} from '../api/types'

export const SESION_CON_FUENTES: SesionGenerada = {
  nivel: 'principiante',
  objetivo: 'coordinar bombo y caja en compás de 4/4',
  duracion_total_minutos: 20,
  tempo_inicial_bpm: 70,
  ejercicios: [
    {
      nombre: 'Pulso básico en hi-hat',
      instrucciones:
        'Toca el hi-hat en cada semicorchea manteniendo el pulso constante a 70 bpm. Cuenta en voz alta: 1-e-y-a, 2-e-y-a…',
      duracion_minutos: 5,
      tempo_bpm: 70,
      patron: {
        compas: '4/4',
        subdivisiones_por_compas: 16,
        bpm: 70,
        pistas: [
          { instrumento: 'hi_hat', pasos: [0, 2, 4, 6, 8, 10, 12, 14] },
        ],
      },
    },
    {
      nombre: 'Bombo en 1 y 3, caja en 2 y 4',
      instrucciones:
        'Añade el bombo en los pulsos 1 y 3, y la caja en 2 y 4. Mantén el hi-hat como guía.',
      duracion_minutos: 10,
      tempo_bpm: 70,
      patron: {
        compas: '4/4',
        subdivisiones_por_compas: 16,
        bpm: 70,
        pistas: [
          { instrumento: 'hi_hat', pasos: [0, 2, 4, 6, 8, 10, 12, 14] },
          { instrumento: 'kick', pasos: [0, 8] },
          { instrumento: 'snare', pasos: [4, 12] },
        ],
      },
    },
    {
      nombre: 'Repaso libre',
      instrucciones: 'Practica el patrón completo sin metrónomo, escuchando tu propio pulso.',
      duracion_minutos: 5,
      tempo_bpm: null,
      patron: null,
    },
  ],
  respuesta:
    'Para coordinar bombo y caja en principiantes se recomienda trabajar primero el hi-hat solo y añadir voces gradualmente [1]. El patrón básico de rock sitúa el bombo en los tiempos 1 y 3 y la caja en 2 y 4 [2].',
  fuentes: {
    '1': 'RhythmMentor — Capítulo 3: Independencia de extremidades',
    '2': 'RhythmMentor — Capítulo 1: Patrones básicos de batería',
  },
  progreso_considerado: 2,
  limite_tempo_aplicado: false,
  tempo_reducido_por_limite: false,
  tempo_limite_bpm: null,
  tempo_solicitado_bpm: 70,
  autoevaluacion_limite: null,
}

export const SESION_SIN_FUENTES: SesionGenerada = {
  ...SESION_CON_FUENTES,
  respuesta:
    'No encontré información de respaldo suficiente en las fuentes disponibles para este objetivo específico.',
  fuentes: {},
  progreso_considerado: 0,
}

export const SESION_CON_LIMITE_TEMPO: SesionGenerada = {
  ...SESION_CON_FUENTES,
  tempo_inicial_bpm: 80,
  limite_tempo_aplicado: true,
  tempo_reducido_por_limite: true,
  tempo_limite_bpm: 80,
  tempo_solicitado_bpm: 300,
  autoevaluacion_limite: { dificultad_percibida: 4, tempo_bpm: 80 },
  ejercicios: SESION_CON_FUENTES.ejercicios.map((ejercicio) => ({
    ...ejercicio,
    tempo_bpm: ejercicio.tempo_bpm != null ? 80 : null,
    patron: ejercicio.patron
      ? { ...ejercicio.patron, bpm: 80 }
      : null,
  })),
}

export const SESION_GUARDADA: SesionGuardada = {
  id: 'c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12',
  creado_en: '2026-12-02T12:00:00+00:00',
  actualizado_en: '2026-12-02T12:00:00+00:00',
  nivel: 'principiante',
  objetivo: 'coordinar bombo y caja en compás de 4/4',
  duracion_total_minutos: 20,
  tempo_inicial_bpm: 70,
  ejercicios: SESION_CON_FUENTES.ejercicios,
  resultados: [{
    id: 'baf3d247-f218-4530-905f-3d0c54a8fca5',
    session_id: 'c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12',
    creado_en: '2026-12-02T12:10:00+00:00',
    completada: true,
    dificultad_percibida: 3,
    comentario: 'Pude mantener el pulso pero la coordinación todavía cuesta.',
  }],
}

export const REGISTRO_PROGRESO: RegistroProgreso = {
  id: 'baf3d247-f218-4530-905f-3d0c54a8fca5',
  session_id: 'c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12',
  creado_en: '2026-12-02T12:10:00+00:00',
  completada: true,
  dificultad_percibida: 3,
  comentario: 'Pude mantener el pulso pero la coordinación todavía cuesta.',
  nivel: 'principiante',
  objetivo: 'coordinar bombo y caja en compás de 4/4',
  tempo_inicial_bpm: 70,
  duracion_total_minutos: 20,
}
