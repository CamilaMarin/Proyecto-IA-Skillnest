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

function formatearFecha(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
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
        titulo="Tu progreso"
        subtitulo="Se basa en tus autoevaluaciones recientes."
      />

      {cargando && <Spinner label="Cargando progreso…" />}

      {error && !cargando && (
        <ErrorBanner mensaje={error.mensaje} onReintentar={cargar} />
      )}

      {!cargando && !error && registros.length === 0 && (
        <div className="progress-page__vacio">
          <AdaptationCard tieneRegistros={false} />
          <p>Todavía no tienes registros de progreso.</p>
          <p>
            Después de guardar una sesión en <Link to="/practica">Mi práctica</Link>,
            registra tu resultado para que aparezca aquí.
          </p>
        </div>
      )}

      {!cargando && !error && registros.length > 0 && (
        <>
          <AdaptationCard tieneRegistros={true} />
          <ol className="progress-page__lista" aria-label="Registros de progreso">
          {registros.map((reg) => (
            <li key={reg.id} className="progress-page__item">
              <Card className="progress-page__card">
                <div className="progress-page__fecha">
                  {formatearFecha(reg.creado_en)}
                </div>

                <h2 className="progress-page__objetivo">{reg.objetivo}</h2>

                <div className="progress-page__meta">
                  <span className="progress-page__meta-item">
                    <span className="progress-page__meta-label">Nivel</span>
                    {reg.nivel}
                  </span>
                  <span className="progress-page__meta-item">
                    <span className="progress-page__meta-label">Duración</span>
                    {reg.duracion_total_minutos} min
                  </span>
                  {reg.tempo_inicial_bpm != null && (
                    <span className="progress-page__meta-item">
                      <span className="progress-page__meta-label">Tempo</span>
                      {reg.tempo_inicial_bpm} BPM
                    </span>
                  )}
                </div>

                <div className="progress-page__resultado">
                  <div className="progress-page__completada">
                    <span className="progress-page__completada-label">Completada</span>
                    <span
                      className={
                        'progress-page__completada-valor' +
                        (reg.completada
                          ? ' progress-page__completada-valor--si'
                          : ' progress-page__completada-valor--no')
                      }
                    >
                      {reg.completada ? 'Sí' : 'No'}
                    </span>
                  </div>

                  <div className="progress-page__dificultad">
                    <span className="progress-page__dificultad-label">Dificultad</span>
                    <div
                      className="progress-page__dificultad-escala"
                      aria-label={`Dificultad ${reg.dificultad_percibida} de 5: ${ETIQUETAS_DIFICULTAD[reg.dificultad_percibida] ?? ''}`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={
                            'progress-page__punto' +
                            (n <= reg.dificultad_percibida ? ' progress-page__punto--activo' : '')
                          }
                          aria-hidden="true"
                        />
                      ))}
                      <span className="progress-page__dificultad-texto">
                        {reg.dificultad_percibida}/5 — {ETIQUETAS_DIFICULTAD[reg.dificultad_percibida] ?? ''}
                      </span>
                    </div>
                  </div>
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
        </>
      )}
    </div>
  )
}
