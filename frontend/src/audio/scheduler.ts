import type { PatronRitmico } from '../api/types'
import { tocarVoz } from './voices'

/** Intervalo de disparo del scheduler (ms). */
const LOOKAHEAD_MS = 25.0

/**
 * Cuántos segundos hacia adelante se programan notas por adelantado.
 * Debe ser mayor que LOOKAHEAD_MS para garantizar notas continuas.
 */
const SCHEDULE_AHEAD_S = 0.1

/**
 * Desplazamiento de inicio: la primera nota se programa este tiempo
 * en el futuro para que la envolvente de ganancia empiece en un
 * instante válido cuando el primer tick() se ejecuta.
 * ~40 ms es suficiente para evitar programar en el pasado y lo
 * suficientemente corto para no ser perceptible como retraso.
 */
const START_OFFSET_S = 0.04

export interface Scheduler {
  iniciar: () => void
  pausar: () => void
  reanudar: () => void
  detener: () => void
  setBpm: (bpm: number) => void
  cleanup: () => void
}

export function crearScheduler(
  patron: PatronRitmico,
  bpmInicial: number,
  onPaso: (paso: number) => void,
  getAudioContext: () => AudioContext | null,
): Scheduler {
  let bpm = bpmInicial
  let pasoActual = 0
  let tiempoProxPaso = 0.0
  let timerId: ReturnType<typeof setInterval> | null = null

  function segundosPorPaso(): number {
    // 16 pasos por compás en 4/4 (semicorcheas)
    return (60.0 / bpm) / 4
  }

  function programarNota(paso: number, tiempo: number): void {
    const ctx = getAudioContext()
    if (!ctx) return
    for (const pista of patron.pistas) {
      if (pista.pasos.includes(paso)) {
        tocarVoz(ctx, pista.instrumento, tiempo)
      }
    }
  }

  function tick(): void {
    const ctx = getAudioContext()
    if (!ctx) return

    while (tiempoProxPaso < ctx.currentTime + SCHEDULE_AHEAD_S) {
      programarNota(pasoActual, tiempoProxPaso)

      // Mover el cursor con un setTimeout calibrado al instante real del audio.
      // adelantoMs ≥ 0: si el tiempo ya pasó (nunca debería ocurrir), disparar ya.
      const adelantoMs = Math.max(0, (tiempoProxPaso - ctx.currentTime) * 1000)
      const pasoParaClosure = pasoActual
      setTimeout(() => onPaso(pasoParaClosure), adelantoMs)

      pasoActual = (pasoActual + 1) % 16
      tiempoProxPaso += segundosPorPaso()
    }
  }

  return {
    iniciar() {
      const ctx = getAudioContext()
      if (!ctx || timerId !== null) return
      pasoActual = 0
      // Iniciar ligeramente en el futuro (START_OFFSET_S) para garantizar que
      // la envolvente de ganancia de la primera nota se programe en un instante
      // válido aunque el primer tick() ocurra con contexto frío.
      // tick() se llama de inmediato para programar las primeras notas ahora;
      // el setInterval continúa para los pasos siguientes.
      tiempoProxPaso = ctx.currentTime + START_OFFSET_S
      tick()  // programar primera(s) nota(s) de inmediato
      timerId = setInterval(tick, LOOKAHEAD_MS)
    },

    pausar() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
      // pasoActual y tiempoProxPaso se conservan para reanudar
    },

    reanudar() {
      const ctx = getAudioContext()
      if (!ctx || timerId !== null) return
      // Reencolar desde el paso pausado, mismo offset de seguridad
      tiempoProxPaso = ctx.currentTime + START_OFFSET_S
      tick()  // programar primer paso de la reanudación de inmediato
      timerId = setInterval(tick, LOOKAHEAD_MS)
    },

    detener() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
      onPaso(-1) // señal de estado detenido
    },

    setBpm(nuevoBpm: number) {
      bpm = nuevoBpm
      // El siguiente tick usará el nuevo valor; no es necesario reiniciar.
    },

    cleanup() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
    },
  }
}
