import { useCallback, useState } from 'react'
import { api } from '../api/client'
import { normalizarError, type AppError } from '../api/errors'
import type { Feedback } from '../api/types'

/**
 * Envía la autoevaluación al endpoint de feedback asociado al ID
 * de la sesión original. La API admite más de un registro por sesión,
 * así que repetir una sesión no duplica la sesión, solo agrega feedback.
 */
export function useFeedbackSesion(sessionId: string | undefined) {
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState(false)
  const [error, setError] = useState<AppError | null>(null)

  const enviar = useCallback(
    async (datos: Feedback) => {
      if (!sessionId || enviando || exito) return
      setEnviando(true)
      setError(null)
      try {
        await api.registrarFeedback(sessionId, datos)
        setExito(true)
      } catch (err) {
        // Conservar selección/comentario: FeedbackForm mantiene su estado
        // interno, aquí solo se expone el error normalizado.
        setError(normalizarError(err))
      } finally {
        setEnviando(false)
      }
    },
    [sessionId, enviando, exito],
  )

  return { enviando, exito, error, enviar }
}
