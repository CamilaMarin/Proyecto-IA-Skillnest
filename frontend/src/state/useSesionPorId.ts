import { useEffect, useState, useCallback } from 'react'
import { api } from '../api/client'
import { normalizarError, type AppError } from '../api/errors'
import type { SesionGuardada } from '../api/types'

/**
 * Recupera una sesión guardada a partir del listado existente
 * `GET /api/v1/sessions?limit=20`. No existe `GET /api/v1/sessions/{id}`,
 * por lo que el detalle se resuelve con los datos del listado.
 */
export function useSesionPorId(id: string | undefined) {
  const [sesion, setSesion] = useState<SesionGuardada | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<AppError | null>(null)

  const recargar = useCallback(async () => {
    if (!id) return
    setCargando(true)
    setError(null)
    try {
      const resp = await api.listarSesiones()
      const encontrada = resp.sesiones.find((s) => s.id === id) ?? null
      if (!encontrada) {
        setError({
          codigo: 'sesion_no_encontrada',
          mensaje: 'La sesión solicitada no está en tu historial reciente.',
        })
      }
      setSesion(encontrada)
    } catch (err) {
      setError(normalizarError(err))
    } finally {
      setCargando(false)
    }
  }, [id])

  useEffect(() => {
    recargar()
  }, [recargar])

  return { sesion, cargando, error, recargar }
}
