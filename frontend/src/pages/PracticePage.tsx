import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import PracticeForm from '../components/PracticeForm'
import ReviewPage from '../components/ReviewPage'
import SaveConfirm from '../components/SaveConfirm'
import { usePractice } from '../state/usePractice'
import './PracticePage.css'

export default function PracticePage() {
  const practice = usePractice()
  const navigate = useNavigate()

  const isGenerating = practice.estado === 'generating'
  const isReviewing =
    practice.estado === 'reviewing' ||
    practice.estado === 'saving' ||
    practice.estado === 'saved' ||
    practice.estado === 'submittingFeedback'

  // Tras guardar, redirigir a Mis sesiones; allí se abre el modal
  // «¿Cómo te fue?» para la sesión recién guardada.
  useEffect(() => {
    if (practice.estado === 'saved' && practice.sesionGuardada) {
      navigate('/sesiones', {
        replace: true,
        state: { feedbackSesionId: practice.sesionGuardada.id },
      })
      practice.reset()
    }
  }, [practice.estado, practice.sesionGuardada, navigate, practice])

  if (isReviewing && practice.preview) {
    return (
      <>
        <ReviewPage
          sesion={practice.preview}
          onMostrarConfirmacion={practice.mostrarConfirmacion}
          onEditarOtro={practice.editarOtro}
        />

        {/* Save confirmation modal */}
        {practice.confirmacionVisible && (
          <SaveConfirm
            sesion={practice.preview}
            saving={practice.estado === 'saving'}
            error={practice.error}
            onConfirmar={practice.guardar}
            onCancelar={practice.ocultarConfirmacion}
          />
        )}
      </>
    )
  }

  return (
    <div className="practice-page">
      <PageHeader
        titulo="Planifica tu práctica"
        subtitulo="Cuéntale al mentor qué quieres practicar y cuánto tiempo tienes."
      />

      <div className="practice-page__layout">
        <Card className="practice-page__form-card">
          <PracticeForm
            onSubmit={practice.generar}
            generando={isGenerating}
            error={practice.error}
            valorInicialObjetivo={practice.solicitud?.objetivo ?? ''}
          />
        </Card>

        <aside className="practice-page__aside" aria-label="Sugerencias">
          <Card>
            <h2 className="practice-page__aside-titulo">¿Cómo funciona?</h2>
            <ol className="practice-page__aside-lista">
              <li>Describe qué quieres practicar con tus propias palabras.</li>
              <li>El mentor busca material de apoyo y genera un plan.</li>
              <li>Revisa el plan y practica a tu ritmo.</li>
              <li>Guarda la sesión cuando estés listo para registrarla.</li>
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  )
}
