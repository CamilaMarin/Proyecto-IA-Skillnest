import { useEffect, useState, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { SesionGuardada, ResultadoSesion } from '../api/types'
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

/** «8 dic.» */
function fechaCorta(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
    })
  } catch {
    return isoString
  }
}

/** Fecha y hora completa para el panel de detalle */
function fechaLarga(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return isoString
  }
}

/** Resumen de resultado: «Sin resultado» | «Dificultad N» */
function resumenResultado(resultados: ResultadoSesion[]): string {
  if (!resultados || resultados.length === 0) return 'Sin resultado'
  const ultimo = resultados[resultados.length - 1]
  return `Dificultad ${ultimo.dificultad_percibida}`
}

export default function HistoryPage() {
  const [sesiones, setSesiones] = useState<SesionGuardada[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<AppError | null>(null)
  const [seleccionada, setSeleccionada] = useState<string | null>(null)
  const [feedbackId, setFeedbackId] = useState<string | null>(null)

  const location = useLocation()
  const navigate = useNavigate()

  // Tras guardar se llega aquí con feedbackSesionId; abre modal y limpia estado.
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
      const lista = resp.sesiones
      setSesiones(lista)
      // Seleccionar la más reciente al cargar
      if (lista.length > 0) {
        setSeleccionada((prev) => prev ?? lista[0].id)
      }
    } catch (err) {
      setError(normalizarError(err))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const sesionDetalle = sesiones.find((s) => s.id === seleccionada) ?? null

  return (
    <div className="history-page">
      {/* ── Encabezado ── */}
      <div className="history-page__header">
        <PageHeader
          titulo="Mis sesiones"
          subtitulo="Sesiones guardadas, de la más reciente a la más antigua."
        />
        <Link to="/practica" className="btn btn--primario history-page__nueva-link">
          Nueva sesión
        </Link>
      </div>

      {cargando && <Spinner label="Cargando sesiones…" />}

      {error && !cargando && (
        <ErrorBanner mensaje={error.mensaje} onReintentar={cargar} />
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
        <div className="history-page__layout">

          {/* ── Columna izquierda: lista ── */}
          <Card className="history-page__lista-card">
            <h2 className="history-page__lista-titulo">Guardadas</h2>
            <ul className="history-page__lista" aria-label="Sesiones guardadas">
              {sesiones.map((sesion) => {
                const activa = sesion.id === seleccionada
                return (
                  <li key={sesion.id}>
                    <button
                      type="button"
                      className={
                        'history-page__fila' +
                        (activa ? ' history-page__fila--activa' : '')
                      }
                      aria-pressed={activa}
                      aria-label={`Sesión: ${sesion.objetivo}`}
                      onClick={() => setSeleccionada(sesion.id)}
                    >
                      <span className="history-page__fila-fecha">
                        {fechaCorta(sesion.creado_en)} · {sesion.objetivo}
                      </span>
                      <span className="history-page__fila-meta">
                        {sesion.duracion_total_minutos} min
                        {sesion.tempo_inicial_bpm != null
                          ? ` · ${sesion.tempo_inicial_bpm} BPM`
                          : ''}
                        {' · '}
                        {resumenResultado(sesion.resultados ?? [])}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="history-page__nota">Muestra hasta 20 sesiones.</p>
          </Card>

          {/* ── Columna derecha: detalle ── */}
          {sesionDetalle ? (
            <Card className="history-page__detalle-card">
              <h2 className="history-page__detalle-objetivo">
                {sesionDetalle.objetivo}
              </h2>

              {/* Meta: fecha, nivel, duración, tempo */}
              <dl className="history-page__detalle-meta-dl">
                <div className="history-page__detalle-meta-item">
                  <dt>Fecha</dt>
                  <dd>{fechaLarga(sesionDetalle.creado_en)}</dd>
                </div>
                <div className="history-page__detalle-meta-item">
                  <dt>Nivel</dt>
                  <dd>{sesionDetalle.nivel}</dd>
                </div>
                <div className="history-page__detalle-meta-item">
                  <dt>Duración</dt>
                  <dd>{sesionDetalle.duracion_total_minutos} min</dd>
                </div>
                {sesionDetalle.tempo_inicial_bpm != null && (
                  <div className="history-page__detalle-meta-item">
                    <dt>Tempo</dt>
                    <dd>{sesionDetalle.tempo_inicial_bpm} BPM</dd>
                  </div>
                )}
              </dl>

              {/* Resultados */}
              {(sesionDetalle.resultados ?? []).length > 0 && (
                <section
                  className="history-page__detalle-resultados"
                  aria-label="Resultados registrados"
                >
                  <h3 className="history-page__detalle-seccion-titulo">
                    Resultados
                  </h3>
                  <ul className="history-page__detalle-resultados-lista">
                    {(sesionDetalle.resultados ?? []).map((r) => (
                      <li key={r.id} className="history-page__detalle-resultado">
                        <span className="history-page__detalle-resultado-fecha">
                          {fechaCorta(r.creado_en)}
                        </span>
                        <span>
                          {r.completada ? 'Completada' : 'No completada'}
                          {' · Dificultad '}
                          {r.dificultad_percibida}/5
                        </span>
                        {r.comentario && (
                          <span className="history-page__detalle-resultado-comentario">
                            «{r.comentario}»
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Ejercicios */}
              <section
                className="history-page__detalle-ejercicios"
                aria-label="Ejercicios de la sesión"
              >
                <ol className="history-page__detalle-lista">
                  {sesionDetalle.ejercicios.map((ej, i) => (
                    <li key={i} className="history-page__detalle-item">
                      <div className="history-page__detalle-cabecera">
                        <span className="history-page__detalle-num" aria-hidden="true">
                          {i + 1}.
                        </span>
                        <span className="history-page__detalle-nombre">
                          {ej.nombre}
                        </span>
                        <span className="history-page__detalle-duracion">
                          {ej.duracion_minutos} min
                        </span>
                      </div>
                      {ej.instrucciones && (
                        <p className="history-page__detalle-instrucciones">
                          {ej.instrucciones}
                        </p>
                      )}
                      {ej.patron != null && (
                        <span className="history-page__tiene-patron">Con patrón</span>
                      )}
                    </li>
                  ))}
                </ol>
              </section>

              {/* Acciones */}
              <div className="history-page__detalle-acciones">
                <Link
                  to={`/sesiones/${sesionDetalle.id}/practicar`}
                  className="btn btn--primario"
                >
                  Practicar de nuevo
                </Link>
                <Link
                  to={`/sesiones/${sesionDetalle.id}/resultado`}
                  className="btn btn--secundario"
                >
                  Registrar resultado
                </Link>
              </div>

              <p className="history-page__nota-fuentes">
                Las fuentes y notas del mentor no se guardan con la sesión.
              </p>
            </Card>
          ) : (
            /* Panel vacío mientras no hay selección (sólo posible si sesiones=[]) */
            <Card className="history-page__detalle-card history-page__detalle-card--vacio">
              <p className="history-page__detalle-placeholder">
                Selecciona una sesión para ver el detalle.
              </p>
            </Card>
          )}
        </div>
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
