import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import type { RegistroProgreso } from '../api/types'
import { api } from '../api/client'
import { normalizarError, type AppError } from '../api/errors'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import AdaptationCard from '../components/AdaptationCard'
import './ProgressPage.css'

/** Fecha y hora compacta: «8 dic. · 12:00» */
function formatearFechaCorta(isoString: string): string {
  try {
    const d = new Date(isoString)
    const fecha = d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
    const hora = d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
    return `${fecha} · ${hora}`
  } catch {
    return isoString
  }
}

const ETIQUETAS_DIFICULTAD: Record<number, string> = {
  1: 'Muy fácil',
  2: 'Fácil',
  3: 'Moderado',
  4: 'Difícil',
  5: 'Muy difícil',
}

export default function ProgressPage() {
  const [registros, setRegistros] = useState<RegistroProgreso[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<AppError | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const resp = await api.progreso()
      setRegistros(resp.registros)
    } catch (err) {
      setError(normalizarError(err))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  return (
    <div className="progress-page">
      <PageHeader
        titulo="Progreso reciente"
        subtitulo="Estas autoevaluaciones (máximo 3) ajustan tu próxima sesión."
      />

      {cargando && <Spinner label="Cargando progreso…" />}

      {error && !cargando && (
        <ErrorBanner mensaje={error.mensaje} onReintentar={cargar} />
      )}

      {!cargando && !error && registros.length === 0 && (
        <div className="progress-page__vacio">
          <p>Todavía no tienes registros de progreso.</p>
          <p>
            Después de guardar una sesión en <Link to="/practica">Mi práctica</Link>,
            registra tu resultado para que aparezca aquí.
          </p>
          <AdaptationCard tieneRegistros={false} />
        </div>
      )}

      {!cargando && !error && registros.length > 0 && (
        <>
          <ol className="progress-page__grid" aria-label="Registros de progreso">
            {registros.map((reg) => (
              <li key={reg.id} className="progress-page__item">
                <Card className="progress-page__card">
                  <div className="progress-page__fecha">
                    {formatearFechaCorta(reg.creado_en)}
                  </div>

                  <h2 className="progress-page__objetivo">{reg.objetivo}</h2>

                  {/* Completada + BPM en una línea */}
                  <p className="progress-page__resumen">
                    {'Completada: '}
                    <strong>{reg.completada ? 'sí' : 'no'}</strong>
                    {reg.tempo_inicial_bpm != null && (
                      <> · {reg.tempo_inicial_bpm} BPM</>
                    )}
                  </p>

                  {/* Escala de dificultad — segmentos ámbar como en la referencia */}
                  <div
                    className="progress-page__dificultad"
                    aria-label={`Dificultad ${reg.dificultad_percibida} de 5: ${ETIQUETAS_DIFICULTAD[reg.dificultad_percibida] ?? ''}`}
                  >
                    <div className="progress-page__barras" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={
                            'progress-page__barra' +
                            (n <= reg.dificultad_percibida
                              ? ' progress-page__barra--activa'
                              : '')
                          }
                        />
                      ))}
                    </div>
                    <span className="progress-page__dificultad-texto">
                      Dificultad {reg.dificultad_percibida} de 5
                    </span>
                  </div>

                  {reg.comentario && (
                    <p className="progress-page__comentario">
                      «{reg.comentario}»
                    </p>
                  )}
                </Card>
              </li>
            ))}
          </ol>

          {/* Regla de adaptación — ancho completo debajo de las tarjetas */}
          <div className="progress-page__adaptacion">
            <AdaptationCard tieneRegistros={true} />
          </div>
        </>
      )}
    </div>
  )
}
