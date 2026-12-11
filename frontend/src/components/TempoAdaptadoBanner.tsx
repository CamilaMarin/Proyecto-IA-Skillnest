import './TempoAdaptadoBanner.css'

interface TempoAdaptadoBannerProps {
  /** BPM pedido en la solicitud (puede ser null si no se pidió uno). */
  tempoSolicitado: number | null
  /** BPM inicial que tendrá la sesión. */
  tempoSesion: number | null
  /** BPM máximo aplicado por la regla de adaptación. */
  tempoLimite: number
  /** Dificultad de la autoevaluación que activó la regla (1–5). */
  dificultad: number | null
  /** Indica si el límite redujo algún BPM de la sesión. */
  tempoReducidoPorLimite: boolean
}

/**
 * Aviso destacado que explica la adaptación por progreso en la revisión.
 * Solo se renderiza cuando el backend informó limite_tempo_aplicado; usa los
 * valores reales de la respuesta, nunca valores fijos.
 */
export default function TempoAdaptadoBanner({
  tempoSolicitado,
  tempoSesion,
  tempoLimite,
  dificultad,
  tempoReducidoPorLimite,
}: TempoAdaptadoBannerProps) {
  const dificultadTexto = dificultad != null ? `${dificultad}/5` : '4 o 5'
  const tempoInicialReducido = tempoSolicitado != null && tempoSolicitado > tempoLimite
  const tempoMostrado = tempoInicialReducido
    ? tempoLimite
    : tempoSesion ?? tempoLimite
  const titulo = tempoReducidoPorLimite
    ? 'Tempo ajustado por tu autoevaluación'
    : 'Tempo mantenido según tu autoevaluación'

  return (
    <section className="tempo-banner" role="note" aria-labelledby="tempo-banner-titulo">
      <div className="tempo-banner__encabezado">
        <h3 id="tempo-banner-titulo" className="tempo-banner__titulo">
          {titulo}
        </h3>
        <p className="tempo-banner__bpm" aria-hidden="true">
          {tempoInicialReducido && (
            <>
              <span className="tempo-banner__bpm-solicitado">{tempoSolicitado}</span>
              <span className="tempo-banner__bpm-flecha">→</span>
            </>
          )}
          <span className="tempo-banner__bpm-actual">{tempoMostrado} BPM</span>
        </p>
      </div>
      <p className="tempo-banner__texto">
        {tempoReducidoPorLimite ? (
          <>
            {tempoInicialReducido ? (
              <>Ajustamos el tempo de <strong>{tempoSolicitado}</strong> a un máximo de{' '}
                <strong>{tempoLimite} BPM</strong> porque tu autoevaluación más reciente para este objetivo
                marcó dificultad <strong>{dificultadTexto}</strong>. El límite se aplica al tempo inicial,
                los ejercicios y los patrones.</>
            ) : tempoSolicitado == null ? (
              <>Ajustamos esta propuesta a un máximo de <strong>{tempoLimite} BPM</strong> porque tu
                autoevaluación más reciente para este objetivo marcó dificultad{' '}
                <strong>{dificultadTexto}</strong>.</>
            ) : (
              <>Reducimos los tempos de ejercicios o patrones que superaban el máximo de{' '}
                <strong>{tempoLimite} BPM</strong> porque tu autoevaluación más reciente para este objetivo
                marcó dificultad <strong>{dificultadTexto}</strong>.</>
            )}{' '}
          </>
        ) : (
          <>
            {tempoSolicitado === tempoLimite ? (
              <>Tu tempo solicitado de <strong>{tempoSolicitado} BPM</strong> ya coincide con el máximo recomendado.</>
            ) : tempoSolicitado != null ? (
              <>Tu tempo solicitado de <strong>{tempoSolicitado} BPM</strong> ya está dentro del máximo recomendado de{' '}
                <strong>{tempoLimite} BPM</strong>.</>
            ) : (
              <>La propuesta quedó en <strong>{tempoSesion ?? tempoLimite} BPM</strong>, dentro del máximo recomendado de{' '}
                <strong>{tempoLimite} BPM</strong>.</>
            )}{' '}
            No fue necesario reducir ningún tempo. Tu autoevaluación más reciente para este objetivo marcó dificultad{' '}
            <strong>{dificultadTexto}</strong>.
          </>
        )}
      </p>
      {tempoSolicitado != null && (
        <p className="tempo-banner__detalle">
          Solicitaste {tempoSolicitado} BPM; el límite es {tempoLimite} BPM.
          {tempoInicialReducido
            ? ` La sesión se limitó a ${tempoLimite} BPM. El límite se aplica al tempo inicial, los ejercicios y los patrones.`
            : ' Se conservó el tempo solicitado.'}
        </p>
      )}
    </section>
  )
}
