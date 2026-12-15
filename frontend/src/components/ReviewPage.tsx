import type { SesionGenerada } from '../api/types'
import PageHeader from './PageHeader'
import Card from './Card'
import Button from './Button'
import ExerciseList from './ExerciseList'
import SourcesPanel from './SourcesPanel'
import TempoAdaptadoBanner from './TempoAdaptadoBanner'
import './ReviewPage.css'

interface ReviewPageProps {
  sesion: SesionGenerada
  onMostrarConfirmacion: () => void
  onEditarOtro: () => void
}

export default function ReviewPage({
  sesion,
  onMostrarConfirmacion,
  onEditarOtro,
}: ReviewPageProps) {
  const tempoBpm = sesion.tempo_inicial_bpm ?? 60

  // El backend informa la adaptación de forma explícita; nunca se deduce
  // comparando los BPM de la solicitud con los de la propuesta.
  const limiteAplicado = sesion.limite_tempo_aplicado === true
  const tempoLimite = sesion.tempo_limite_bpm ?? sesion.tempo_inicial_bpm
  const tempoSolicitado = sesion.tempo_solicitado_bpm ?? null
  const dificultadLimite = sesion.autoevaluacion_limite?.dificultad_percibida ?? null

  return (
    <div className="review-page">
      <PageHeader titulo="Tu sesión" />

      <div className="review-page__meta">
        <span className="review-page__meta-item">
          <span className="review-page__meta-label">Objetivo</span>
          {sesion.objetivo}
        </span>
        <span className="review-page__meta-item">
          <span className="review-page__meta-label">Nivel</span>
          {sesion.nivel}
        </span>
        <span className="review-page__meta-item">
          <span className="review-page__meta-label">Duración</span>
          {sesion.duracion_total_minutos} min
        </span>
        {sesion.tempo_inicial_bpm != null && (
          <span className="review-page__meta-item">
            <span className="review-page__meta-label">
              {limiteAplicado ? 'Tempo de práctica' : 'Tempo'}
            </span>
            {sesion.tempo_inicial_bpm} BPM
          </span>
        )}
        {limiteAplicado && tempoSolicitado != null && (
          <span className="review-page__meta-item review-page__meta-item--secundario">
            <span className="review-page__meta-label">Tempo solicitado</span>
            {tempoSolicitado} BPM
          </span>
        )}
        <button
          type="button"
          className="review-page__editar-link"
          onClick={onEditarOtro}
        >
          Editar objetivo
        </button>
      </div>

      {sesion.progreso_considerado > 0 && (
        <p className="review-page__progreso-nota" aria-live="polite">
          Se consideraron {sesion.progreso_considerado}{' '}
          {sesion.progreso_considerado === 1 ? 'autoevaluación reciente' : 'autoevaluaciones recientes'}.
        </p>
      )}

      {limiteAplicado && tempoLimite != null && (
        <TempoAdaptadoBanner
          tempoSolicitado={tempoSolicitado}
          tempoSesion={sesion.tempo_inicial_bpm}
          tempoLimite={tempoLimite}
          dificultad={dificultadLimite}
          tempoReducidoPorLimite={sesion.tempo_reducido_por_limite === true}
        />
      )}

      <div className="review-page__layout">
        <div className="review-page__main">
          <section aria-labelledby="ejercicios-titulo">
            <h2 id="ejercicios-titulo" className="review-page__section-titulo">
              Ejercicios
            </h2>
            <ExerciseList
              ejercicios={sesion.ejercicios}
              tempoBpm={tempoBpm}
            />
          </section>
        </div>

        <aside className="review-page__aside">
          <Card>
            <SourcesPanel
              respuesta={sesion.respuesta}
              fuentes={sesion.fuentes}
            />
          </Card>
        </aside>
      </div>

      <div className="review-page__actions">
        <Button variante="secundario" onClick={onEditarOtro}>
          Crear otra propuesta
        </Button>
        <Button variante="primario" onClick={onMostrarConfirmacion}>
          Guardar sesión
        </Button>
      </div>
    </div>
  )
}
