import { useEffect, useState, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { SesionGuardada } from '../api/types'
import { api } from '../api/client'
import { normalizarError, type AppError } from '../api/errors'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import FeedbackModal from '../components/FeedbackModal'
import { useFeedbackSesion } from '../state/useFeedbackSesion'
import './HistoryPage.css'

interface EstadoNavegacion {
  feedbackSesionId?: string
}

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

export default function HistoryPage() {
  const [sesiones, setSesiones] = useState<SesionGuardada[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<AppError | null>(null)
  const [seleccionada, setSeleccionada] = useState<string | null>(null)
  const [feedbackId, setFeedbackId] = useState<string | null>(null)

  const location = useLocation()
  const navigate = useNavigate()

  // Tras guardar una sesión se llega aquí con feedbackSesionId en el estado
  // de la navegación: se abre el modal «¿Cómo te fue?» y se limpia el estado
  // para que una recarga no lo reabra.
  useEffect(() => {
    const estado = location.state as EstadoNavegacion | null
    if (estado?.feedbackSesionId) {
      setFeedbackId(estado.feedbackSesionId)
      navigate('/sesiones', { replace: true, state: null })
    }
  }, [location.state, navigate])

  const feedback = useFeedbackSesion(feedbackId ?? undefined)
  const sesionFeedback = feedbackId
    ? sesiones.find((s) => s.id === feedbackId) ?? null
    : null

  const cerrarFeedback = useCallback(() => {
    setFeedbackId(null)
  }, [])

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const resp = await api.listarSesiones()
      setSesiones(resp.sesiones)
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
    <div className="history-page">
      <div className="history-page__header">
        <PageHeader titulo="Mis sesiones" />
        <Link to="/practica" className="btn btn--primario history-page__nueva-link">
          Nueva sesión
        </Link>
      </div>

      {cargando && <Spinner label="Cargando sesiones…" />}

      {error && !cargando && (
        <ErrorBanner
          mensaje={error.mensaje}
          onReintentar={cargar}
        />
      )}

      {!cargando && !error && sesiones.length === 0 && (
        <div className="history-page__vacio">
          <p>Todavía no tienes sesiones guardadas.</p>
          <p>
            Ve a <Link to="/practica">Mi práctica</Link> para generar y guardar tu primera sesión.
          </p>
        </div>
      )}

      {!cargando && sesiones.length > 0 && (
        <ol className="history-page__lista" aria-label="Sesiones guardadas">
          {sesiones.map((sesion) => (
            <li key={sesion.id} className="history-page__item">
              <Card className="history-page__card">
                <div className="history-page__card-header">
                  <div className="history-page__card-info">
                    <p className="history-page__fecha">
                      {formatearFecha(sesion.creado_en)}
                    </p>
                    <h2 className="history-page__objetivo">{sesion.objetivo}</h2>
                    <div className="history-page__meta">
                      <span className="history-page__meta-item">
                        <span className="history-page__meta-label">Nivel</span>
                        {sesion.nivel}
                      </span>
                      <span className="history-page__meta-item">
                        <span className="history-page__meta-label">Duración</span>
                        {sesion.duracion_total_minutos} min
                      </span>
                      {sesion.tempo_inicial_bpm != null && (
                        <span className="history-page__meta-item">
                          <span className="history-page__meta-label">Tempo</span>
                          {sesion.tempo_inicial_bpm} BPM
                        </span>
                      )}
                    </div>
                    <section
                      className="history-page__resultados"
                      aria-label={`Resultados de práctica: ${sesion.objetivo}`}
                    >
                      <h3 className="history-page__resultados-titulo">Resultados de práctica</h3>
                      {(sesion.resultados ?? []).length === 0 ? (
                        <p className="history-page__sin-resultados">Todavía no hay resultados registrados.</p>
                      ) : (
                        <ul className="history-page__resultados-lista">
                          {(sesion.resultados ?? []).map((resultado) => (
                            <li key={resultado.id} className="history-page__resultado">
                              <p className="history-page__resultado-fecha">
                                Práctica registrada el {formatearFecha(resultado.creado_en)}
                              </p>
                              <p className="history-page__resultado-resumen">
                                {resultado.completada ? 'Completada' : 'No completada'}
                                {' · Dificultad '}
                                {resultado.dificultad_percibida}/5
                              </p>
                              {resultado.comentario && (
                                <p className="history-page__resultado-comentario">
                                  {resultado.comentario}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                  <button
                    type="button"
                    className="history-page__ver-btn"
                    aria-expanded={seleccionada === sesion.id}
                    aria-controls={`detalle-${sesion.id}`}
                    onClick={() =>
                      setSeleccionada(seleccionada === sesion.id ? null : sesion.id)
                    }
                  >
                    {seleccionada === sesion.id ? 'Ocultar sesión' : 'Ver sesión'}
                  </button>
                </div>

                <div className="history-page__ejercicios">
                  <span className="history-page__ejercicios-titulo">
                    {sesion.ejercicios.length}{' '}
                    {sesion.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}
                  </span>
                  <ul className="history-page__ejercicios-lista">
                    {sesion.ejercicios.slice(0, 3).map((ej, i) => (
                      <li key={i} className="history-page__ejercicio-nombre">
                        {ej.nombre}
                        {ej.patron != null && (
                          <span
                            className="history-page__tiene-patron"
                            role="img"
                            aria-label="incluye patrón"
                          >
                            {' ◎'}
                          </span>
                        )}
                      </li>
                    ))}
                    {sesion.ejercicios.length > 3 && (
                      <li className="history-page__mas">
                        +{sesion.ejercicios.length - 3} más
                      </li>
                    )}
                  </ul>
                </div>

                {seleccionada === sesion.id && (
                  <div id={`detalle-${sesion.id}`} className="history-page__detalle">
                    <h3 className="history-page__detalle-titulo">
                      Ejercicios de la sesión
                    </h3>
                    <ol className="history-page__detalle-lista">
                      {sesion.ejercicios.map((ej, i) => (
                        <li key={i} className="history-page__detalle-item">
                          <div className="history-page__detalle-cabecera">
                            <span className="history-page__detalle-num" aria-hidden="true">
                              {i + 1}
                            </span>
                            <span className="history-page__detalle-nombre">{ej.nombre}</span>
                            <span className="history-page__detalle-meta">
                              {ej.duracion_minutos} min
                              {ej.tempo_bpm != null ? ` · ${ej.tempo_bpm} BPM` : ''}
                              {' · '}
                              {ej.patron != null ? 'con patrón' : 'sin patrón'}
                            </span>
                          </div>
                          {ej.instrucciones && (
                            <p className="history-page__detalle-instrucciones">
                              {ej.instrucciones}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                    <div className="history-page__detalle-acciones">
                      <Link
                        to={`/sesiones/${sesion.id}/practicar`}
                        className="btn btn--primario history-page__accion"
                      >
                        Practicar de nuevo
                      </Link>
                      <Link
                        to={`/sesiones/${sesion.id}/resultado`}
                        className="btn btn--secundario history-page__accion"
                      >
                        Registrar resultado
                      </Link>
                    </div>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}

      {sesionFeedback && (
        <FeedbackModal
          sesion={sesionFeedback}
          enviando={feedback.enviando}
          exito={feedback.exito}
          error={feedback.error}
          onSubmit={feedback.enviar}
          onVerProgreso={() => navigate('/progreso')}
          onCerrar={cerrarFeedback}
        />
      )}
    </div>
  )
}
