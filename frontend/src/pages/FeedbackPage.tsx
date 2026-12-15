import { useParams, Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import FeedbackForm from '../components/FeedbackForm'
import { useSesionPorId } from '../state/useSesionPorId'
import { useFeedbackSesion } from '../state/useFeedbackSesion'
import './FeedbackPage.css'

/**
 * Autoevaluación posterior a practicar una sesión guardada.
 * El feedback se asocia al ID de la sesión original; la API permite
 * más de un registro de feedback para la misma sesión.
 */
export default function FeedbackPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { sesion, cargando, error, recargar } = useSesionPorId(id)
  const feedback = useFeedbackSesion(id)

  if (cargando) {
    return (
      <div className="feedback-page">
        <PageHeader titulo="¿Cómo te fue?" subtitulo="Cargando tu sesión guardada…" />
        <Spinner label="Cargando sesión guardada…" />
      </div>
    )
  }

  if (error || !sesion) {
    return (
      <div className="feedback-page">
        <PageHeader titulo="¿Cómo te fue?" />
        {error && <ErrorBanner mensaje={error.mensaje} onReintentar={recargar} />}
        <p className="feedback-page__volver">
          <Link to="/sesiones">Volver a Mis sesiones</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="feedback-page">
      <PageHeader
        titulo="¿Cómo te fue?"
        subtitulo="Tu autoevaluación ayuda al mentor a adaptar tus próximas sesiones."
      />
      <div className="feedback-page__contenido">
        <Card>
          <FeedbackForm
            sesionObjetivo={sesion.objetivo}
            enviando={feedback.enviando}
            exito={feedback.exito}
            error={feedback.error}
            onSubmit={feedback.enviar}
            onVerProgreso={() => navigate('/progreso')}
          />
        </Card>
        <p className="feedback-page__volver">
          <Link to="/sesiones">Volver a Mis sesiones</Link>
        </p>
      </div>
    </div>
  )
}
