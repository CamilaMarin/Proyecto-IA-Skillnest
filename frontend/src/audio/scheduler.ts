import type { PatronRitmico } from '../api/types'
import { tocarVoz } from './voices'

const LOOKAHEAD_MS = 25.0    // how often the scheduler fires (ms)
const SCHEDULE_AHEAD_S = 0.1 // schedule notes this far in advance (seconds)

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
    // 16 steps per bar at current BPM (semiquavers)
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
      onPaso(pasoActual)
      pasoActual = (pasoActual + 1) % 16
      tiempoProxPaso += segundosPorPaso()
    }
  }

  return {
    iniciar() {
      const ctx = getAudioContext()
      if (!ctx || timerId !== null) return
      pasoActual = 0
      tiempoProxPaso = ctx.currentTime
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
      // Reencolar desde el paso pausado en el instante actual
      tiempoProxPaso = ctx.currentTime
      timerId = setInterval(tick, LOOKAHEAD_MS)
    },

    detener() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
      onPaso(-1)  // signal stopped state
    },

    setBpm(nuevoBpm: number) {
      bpm = nuevoBpm
      // No need to restart — next tick will use updated value
    },

    cleanup() {
      if (timerId !== null) {
        clearInterval(timerId)
        timerId = null
      }
    },
  }
}
