import { useState, useRef, useEffect, useCallback } from 'react'
import type { PatronRitmico } from '../api/types'
import { crearScheduler, type Scheduler } from './scheduler'

export type EstadoReproduccion = 'stopped' | 'playing' | 'paused' | 'unavailable'

export interface UseDrumPlayerResult {
  estado: EstadoReproduccion
  pasoCursor: number | null
  bpm: number
  setBpm: (bpm: number) => void
  iniciar: () => void
  pausar: () => void
  reanudar: () => void
  detener: () => void
  audioNoDisponible: boolean
}

function intentarCrearAudioContext(): AudioContext | null {
  try {
    return new AudioContext()
  } catch {
    return null
  }
}

export function useDrumPlayer(
  patron: PatronRitmico | null,
  bpmInicial: number,
): UseDrumPlayerResult {
  const [estado, setEstado] = useState<EstadoReproduccion>(() => {
    // Check at mount whether Web Audio is available
    if (
      typeof AudioContext === 'undefined' &&
      typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext === 'undefined'
    ) {
      return 'unavailable'
    }
    return 'stopped'
  })
  const [pasoCursor, setPasoCursor] = useState<number | null>(null)
  const [bpm, setBpmState] = useState(bpmInicial)

  const ctxRef = useRef<AudioContext | null>(null)
  const schedulerRef = useRef<Scheduler | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      schedulerRef.current?.cleanup()
      ctxRef.current?.close().catch(() => {})
    }
  }, [])

  // When patron changes (e.g., different exercise), stop playback
  useEffect(() => {
    if (schedulerRef.current) {
      schedulerRef.current.detener()
      schedulerRef.current.cleanup()
      schedulerRef.current = null
    }
    setPasoCursor(null)
    setEstado(prev => prev === 'unavailable' ? 'unavailable' : 'stopped')
  }, [patron])

  const iniciar = useCallback(() => {
    if (!patron || estado === 'unavailable') return
    if (estado === 'playing') return  // already playing

    // Lazy-create or resume AudioContext after user gesture
    if (!ctxRef.current) {
      ctxRef.current = intentarCrearAudioContext()
      if (!ctxRef.current) {
        setEstado('unavailable')
        return
      }
    }

    const ctx = ctxRef.current

    if (estado === 'paused' && schedulerRef.current) {
      // Reanudar el reloj pausado — primero desbloquear el contexto si es necesario
      const doReanudar = () => {
        schedulerRef.current!.reanudar()
        setEstado('playing')
      }
      if (ctx.state === 'suspended') {
        ctx.resume().then(doReanudar).catch(() => {})
      } else {
        doReanudar()
      }
      return
    }

    // Create new scheduler for this patron
    const doIniciar = () => {
      schedulerRef.current?.cleanup()
      schedulerRef.current = crearScheduler(
        patron,
        bpm,
        (paso) => {
          if (paso === -1) {
            setPasoCursor(null)
          } else {
            setPasoCursor(paso)
          }
        },
        () => ctxRef.current,
      )
      schedulerRef.current.iniciar()
      setEstado('playing')
    }

    if (ctx.state === 'suspended') {
      ctx.resume().then(doIniciar).catch(() => {})
    } else {
      doIniciar()
    }
  }, [patron, estado, bpm])

  const pausar = useCallback(() => {
    if (estado !== 'playing') return
    schedulerRef.current?.pausar()
    setEstado('paused')  // el cursor permanece en el último paso
  }, [estado])

  const reanudar = useCallback(() => {
    if (estado !== 'paused') return
    const ctx = ctxRef.current
    if (!ctx) return
    const doReanudar = () => {
      schedulerRef.current?.reanudar()
      setEstado('playing')
    }
    if (ctx.state === 'suspended') {
      ctx.resume().then(doReanudar).catch(() => {})
    } else {
      doReanudar()
    }
  }, [estado])

  const detener = useCallback(() => {
    schedulerRef.current?.detener()
    schedulerRef.current?.cleanup()
    schedulerRef.current = null
    setPasoCursor(null)
    setEstado(prev => prev === 'unavailable' ? 'unavailable' : 'stopped')
  }, [])

  const setBpm = useCallback((nuevoBpm: number) => {
    setBpmState(nuevoBpm)
    schedulerRef.current?.setBpm(nuevoBpm)
    // NOTE: never modifies the patron or the API preview
  }, [])

  return {
    estado,
    pasoCursor,
    bpm,
    setBpm,
    iniciar,
    pausar,
    reanudar,
    detener,
    audioNoDisponible: estado === 'unavailable',
  }
}
