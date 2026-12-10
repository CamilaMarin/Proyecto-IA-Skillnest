import { useReducer, useCallback } from 'react'
import { api } from '../api/client'
import { normalizarError, type AppError } from '../api/errors'
import type { Feedback, SesionGenerada, SesionGuardada, SolicitudGenerar } from '../api/types'

type EstadoSesion =
  | 'editing'
  | 'generating'
  | 'reviewing'
  | 'saving'
  | 'saved'
  | 'submittingFeedback'
  | 'error'

interface EstadoPractica {
  estado: EstadoSesion
  solicitud: SolicitudGenerar | null
  preview: SesionGenerada | null   // NEVER mutated
  sesionGuardada: SesionGuardada | null
  error: AppError | null
  feedbackExito: boolean
  confirmacionVisible: boolean     // show save modal
}

type AccionPractica =
  | { type: 'GENERAR_INICIO'; solicitud: SolicitudGenerar }
  | { type: 'GENERAR_EXITO'; preview: SesionGenerada }
  | { type: 'GENERAR_ERROR'; error: AppError }
  | { type: 'EDITAR' }
  | { type: 'MOSTRAR_CONFIRMACION' }
  | { type: 'OCULTAR_CONFIRMACION' }
  | { type: 'GUARDAR_INICIO' }
  | { type: 'GUARDAR_EXITO'; sesion: SesionGuardada }
  | { type: 'GUARDAR_ERROR'; error: AppError }
  | { type: 'FEEDBACK_INICIO' }
  | { type: 'FEEDBACK_EXITO' }
  | { type: 'FEEDBACK_ERROR'; error: AppError }
  | { type: 'RESET' }

const estadoInicial: EstadoPractica = {
  estado: 'editing',
  solicitud: null,
  preview: null,
  sesionGuardada: null,
  error: null,
  feedbackExito: false,
  confirmacionVisible: false,
}

function reducer(state: EstadoPractica, accion: AccionPractica): EstadoPractica {
  switch (accion.type) {
    case 'GENERAR_INICIO':
      return { ...state, estado: 'generating', solicitud: accion.solicitud, error: null }
    case 'GENERAR_EXITO':
      return { ...state, estado: 'reviewing', preview: accion.preview, error: null }
    case 'GENERAR_ERROR':
      return { ...state, estado: 'error', error: accion.error }
    case 'EDITAR':
      return { ...state, estado: 'editing', error: null, confirmacionVisible: false }
    case 'MOSTRAR_CONFIRMACION':
      return { ...state, confirmacionVisible: true, error: null }
    case 'OCULTAR_CONFIRMACION':
      return { ...state, confirmacionVisible: false, error: null }
    case 'GUARDAR_INICIO':
      return { ...state, estado: 'saving', error: null }
    case 'GUARDAR_EXITO':
      return { ...state, estado: 'saved', sesionGuardada: accion.sesion, confirmacionVisible: false, error: null }
    case 'GUARDAR_ERROR':
      return { ...state, estado: 'reviewing', error: accion.error }
    case 'FEEDBACK_INICIO':
      return { ...state, estado: 'submittingFeedback', error: null }
    case 'FEEDBACK_EXITO':
      return { ...state, estado: 'saved', feedbackExito: true, error: null }
    case 'FEEDBACK_ERROR':
      return { ...state, estado: 'saved', error: accion.error }
    case 'RESET':
      return estadoInicial
    default:
      return state
  }
}

export function usePractice() {
  const [state, dispatch] = useReducer(reducer, estadoInicial)

  const generar = useCallback(async (solicitud: SolicitudGenerar) => {
    if (state.estado === 'generating') return
    dispatch({ type: 'GENERAR_INICIO', solicitud })
    try {
      const preview = await api.generarSesion(solicitud)
      dispatch({ type: 'GENERAR_EXITO', preview })
    } catch (err) {
      dispatch({ type: 'GENERAR_ERROR', error: normalizarError(err) })
    }
  }, [state.estado])

  const mostrarConfirmacion = useCallback(() => {
    dispatch({ type: 'MOSTRAR_CONFIRMACION' })
  }, [])

  const ocultarConfirmacion = useCallback(() => {
    dispatch({ type: 'OCULTAR_CONFIRMACION' })
  }, [])

  const guardar = useCallback(async () => {
    if (!state.preview || state.estado === 'saving') return
    dispatch({ type: 'GUARDAR_INICIO' })
    try {
      // Send preview exactly as-is + confirmacion_usuario: true
      const sesion = await api.guardarSesion({ ...state.preview, confirmacion_usuario: true })
      dispatch({ type: 'GUARDAR_EXITO', sesion })
    } catch (err) {
      dispatch({ type: 'GUARDAR_ERROR', error: normalizarError(err) })
    }
  }, [state.preview, state.estado])

  const registrarFeedback = useCallback(async (datos: Feedback) => {
    if (!state.sesionGuardada || state.estado === 'submittingFeedback') return
    dispatch({ type: 'FEEDBACK_INICIO' })
    try {
      await api.registrarFeedback(state.sesionGuardada.id, datos)
      dispatch({ type: 'FEEDBACK_EXITO' })
    } catch (err) {
      dispatch({ type: 'FEEDBACK_ERROR', error: normalizarError(err) })
    }
  }, [state.sesionGuardada, state.estado])

  const editarOtro = useCallback(() => {
    dispatch({ type: 'EDITAR' })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  return {
    ...state,
    generar,
    mostrarConfirmacion,
    ocultarConfirmacion,
    guardar,
    registrarFeedback,
    editarOtro,
    reset,
  }
}
