import { describe, it, expect } from 'vitest'
import { api } from '../api/client'
import { normalizarError } from '../api/errors'

describe('api.health', () => {
  it('returns estado disponible via MSW', async () => {
    const result = await api.health()
    expect(result.estado).toBe('disponible')
  })
})

describe('api.generarSesion', () => {
  it('returns SesionGenerada with exercises', async () => {
    const result = await api.generarSesion({
      nivel: 'principiante',
      objetivo: 'coordinar bombo y caja',
      duracion_total_minutos: 20,
      tempo_inicial_bpm: 70,
    })
    expect(result.ejercicios.length).toBeGreaterThan(0)
    expect(typeof result.respuesta).toBe('string')
    expect(typeof result.fuentes).toBe('object')
  })
})

describe('api.listarSesiones', () => {
  it('returns sesiones array', async () => {
    const result = await api.listarSesiones()
    expect(Array.isArray(result.sesiones)).toBe(true)
  })
})

describe('api.progreso', () => {
  it('returns registros array', async () => {
    const result = await api.progreso()
    expect(Array.isArray(result.registros)).toBe(true)
  })
})

describe('normalizarError (timeout)', () => {
  it('normaliza AbortError como timeout con mensaje accionable', () => {
    const error = normalizarError(
      new DOMException('The operation was aborted.', 'AbortError'),
    )
    expect(error.codigo).toBe('timeout')
    expect(error.mensaje).toMatch(/tardó demasiado/i)
  })
})
