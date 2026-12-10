import { useParams, Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import ExerciseList from '../components/ExerciseList'
import { useSesionPorId } from '../state/useSesionPorId'
import './SessionPracticePage.css'

/**
 * Práctica de una sesión guardada existente.
 * No llama a POST /api/v1/sessions/generate ni a POST /api/v1/sessions:
 * la sesión ya está persistida y solo se vuelve a practicar tal como se guardó.
 */
export default function SessionPracticePage() {
  const { id } = useParams<{ id: string }>()
  const { sesion, cargando, error, recargar } = useSesionPorId(id)

  if (cargando) {
    return (
      <div className="session-practice">
        <PageHeader titulo="Practicar sesión" subtitulo="Cargando tu sesión guardada…" />
        <Spinner label="Cargando sesión guardada…" />
      </div>
    )
  }

  if (error || !sesion) {
    return (
      <div className="session-practice">
        <PageHeader titulo="Practicar sesión" />
        {error && <ErrorBanner mensaje={error.mensaje} onReintentar={recargar} />}
        <p className="session-practice__volver">
          <Link to="/sesiones">Volver a Mis sesiones</Link>
        </p>
      </div>
    )
  }

  const tempoBpm = sesion.tempo_inicial_bpm ?? 60

  return (
    <div className="session-practice">
      <PageHeader
        titulo="Practicar de nuevo"
        subtitulo="Esta es la sesión tal como la guardaste. Puedes ajustar el tempo solo para escuchar."
      />

      <Card className="session-practice__resumen">
        <div className="session-practice__meta">
          <span className="session-practice__meta-item">
            <span className="session-practice__meta-label">Objetivo</span>
            {sesion.objetivo}
          </span>
          <span className="session-practice__meta-item">
            <span className="session-practice__meta-label">Nivel</span>
            {sesion.nivel}
          </span>
          <span className="session-practice__meta-item">
            <span className="session-practice__meta-label">Duración</span>
            {sesion.duracion_total_minutos} min
          </span>
          {sesion.tempo_inicial_bpm != null && (
            <span className="session-practice__meta-item">
              <span className="session-practice__meta-label">Tempo inicial</span>
              {sesion.tempo_inicial_bpm} BPM
            </span>
          )}
        </div>
      </Card>

      <section aria-labelledby="session-practice-ejercicios" className="session-practice__ejercicios">
        <h2 id="session-practice-ejercicios" className="session-practice__section-titulo">
          Ejercicios
        </h2>
        <ExerciseList ejercicios={sesion.ejercicios} tempoBpm={tempoBpm} />
      </section>

      <div className="session-practice__actions">
        <Link to="/sesiones" className="btn btn--secundario session-practice__link">
          Terminar y volver a Mis sesiones
        </Link>
        <Link
          to={`/sesiones/${sesion.id}/resultado`}
          className="btn btn--primario session-practice__registrar"
        >
          Registrar resultado
        </Link>
      </div>
    </div>
  )
}
