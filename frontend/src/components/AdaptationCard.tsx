import Card from './Card'
import './AdaptationCard.css'

interface AdaptationCardProps {
  /** Si hay autoevaluaciones registradas (registros.length > 0). */
  tieneRegistros: boolean
}

/**
 * Tarjeta informativa que explica la regla de adaptación implementada en
 * ServicioGeneracion.generar. Describe el comportamiento real; no promete
 * mejoras automáticas ni métricas que la API no calcula.
 */
export default function AdaptationCard({ tieneRegistros }: AdaptationCardProps) {
  return (
    <Card className="adaptation-card">
      <h2 className="adaptation-card__titulo">Cómo se adapta tu próxima sesión</h2>
      {tieneRegistros ? (
        <div className="adaptation-card__cuerpo">
          <p>
            Al generar una nueva sesión, el mentor revisa hasta tus{' '}
            <strong>tres autoevaluaciones más recientes</strong>, sin importar el objetivo
            de cada una.
          </p>
          <p>
            Si entre esas autoevaluaciones hay una del{' '}
            <strong>mismo objetivo</strong> que buscas practicar, con dificultad{' '}
            <strong>4 o 5</strong> y con un tempo inicial registrado, la próxima
            propuesta conserva el objetivo y limita el tempo inicial, los tempos de los
            ejercicios y el BPM de los patrones para no superar el BPM de esa sesión.
          </p>
          <p>
            Si ninguna de esas autoevaluaciones cumple esas condiciones, no se aplica el
            límite de tempo.
          </p>
        </div>
      ) : (
        <div className="adaptation-card__cuerpo">
          <p>
            Todavía no hay autoevaluaciones. En este caso el mentor genera una{' '}
            <strong>propuesta inicial sin ajuste por progreso</strong>.
          </p>
          <p>
            Cuando registres autoevaluaciones, se usarán hasta las tres más recientes
            para decidir si limita el tempo de tu próxima sesión con el mismo objetivo.
          </p>
        </div>
      )}
    </Card>
  )
}
