import './TempoAdaptadoBanner.css'

interface TempoAdaptadoBannerProps {
  /** BPM pedido en la solicitud (puede ser null si no se pidió uno). */
  tempoSolicitado: number | null
  /** BPM máximo aplicado por la regla de adaptación. */
  tempoLimite: number
  /** Dificultad de la autoevaluación que activó la regla (1–5). */
  dificultad: number | null
}

/**
 * Aviso destacado que explica la adaptación por progreso en la revisión.
 * Solo se renderiza cuando el backend informó limite_tempo_aplicado; usa los
 * valores reales de la respuesta, nunca valores fijos.
 */
export default function TempoAdaptadoBanner({
  tempoSolicitado,
  tempoLimite,
  dificultad,
}: TempoAdaptadoBannerProps) {
  const dificultadTexto = dificultad != null ? `${dificultad}/5` : '4 o 5'
  const fraseTempo = tempoSolicitado != null
    ? <>Ajustamos el tempo de <strong>{tempoSolicitado}</strong> a un máximo de{' '}
        <strong>{tempoLimite} BPM</strong>
      </>
    : <>Ajustamos esta propuesta a un máximo de <strong>{tempoLimite} BPM</strong></>

  return (
    <section className="tempo-banner" role="note" aria-labelledby="tempo-banner-titulo">
      <div className="tempo-banner__encabezado">
        <h3 id="tempo-banner-titulo" className="tempo-banner__titulo">
          Tempo ajustado por tu autoevaluación
        </h3>
        <p className="tempo-banner__bpm" aria-hidden="true">
          {tempoSolicitado != null && (
            <>
              <span className="tempo-banner__bpm-solicitado">{tempoSolicitado}</span>
              <span className="tempo-banner__bpm-flecha">→</span>
            </>
          )}
          <span className="tempo-banner__bpm-actual">{tempoLimite} BPM</span>
        </p>
      </div>
      <p className="tempo-banner__texto">
        {fraseTempo} porque tu autoevaluación más reciente para este objetivo
        marcó dificultad <strong>{dificultadTexto}</strong>. El límite se aplica
        al tempo inicial, los ejercicios y los patrones.
      </p>
      {tempoSolicitado != null && (
        <p className="tempo-banner__detalle">
          Solicitaste {tempoSolicitado} BPM; practicarás esta sesión a un máximo
          de {tempoLimite} BPM.
        </p>
      )}
    </section>
  )
}
