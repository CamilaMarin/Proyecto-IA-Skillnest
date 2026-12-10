import type { PatronRitmico } from '../api/types'
import './PatternGrid.css'

const INSTRUMENTO_INFO: Record<string, { label: string; clase: string; simbolo: string }> = {
  hi_hat: { label: 'Hi-hat', clase: 'pattern-grid__cell--hihat', simbolo: '×' },
  snare:  { label: 'Caja',   clase: 'pattern-grid__cell--snare',  simbolo: '●' },
  kick:   { label: 'Bombo',  clase: 'pattern-grid__cell--kick',   simbolo: '■' },
}

const DESCONOCIDO = { label: 'Otro', clase: 'pattern-grid__cell--desconocido', simbolo: '◆' }

function infoInstrumento(instrumento: string) {
  return INSTRUMENTO_INFO[instrumento] ?? { ...DESCONOCIDO, label: instrumento }
}

interface PatternGridProps {
  patron: PatronRitmico
  pasoCursor: number | null  // 0–15 or null when stopped
  'aria-label'?: string
}

const STEPS = 16
const STEPS_PER_ROW = 8  // split 8+8 on mobile

export default function PatternGrid({
  patron,
  pasoCursor,
  'aria-label': ariaLabel,
}: PatternGridProps) {
  if (patron.pistas.length === 0) {
    return (
      <div className="pattern-grid__vacio">
        Patrón sin pistas.
      </div>
    )
  }

  return (
    <div
      className="pattern-grid"
      role="img"
      aria-label={ariaLabel ?? `Patrón ${patron.compas}, ${patron.bpm} BPM`}
    >
      {/* Legend */}
      <div className="pattern-grid__leyenda" aria-label="Leyenda de instrumentos">
        {patron.pistas.map((pista) => {
          const info = infoInstrumento(pista.instrumento)
          return (
            <span key={pista.instrumento} className="pattern-grid__leyenda-item">
              <span className={`pattern-grid__leyenda-simbolo ${info.clase}`} aria-hidden="true">
                {info.simbolo}
              </span>
              {info.label}
            </span>
          )
        })}
      </div>

      {/* Grid */}
      <div className="pattern-grid__tracks">
        {patron.pistas.map((pista) => {
          const info = infoInstrumento(pista.instrumento)
          const activos = new Set(pista.pasos)

          return (
            <div key={pista.instrumento} className="pattern-grid__track">
              <span className="pattern-grid__track-label" aria-hidden="true">
                {info.label}
              </span>
              {/* Two rows of 8 for mobile */}
              {[0, STEPS_PER_ROW].map((offset) => (
                <div key={offset} className="pattern-grid__row">
                  {Array.from({ length: STEPS_PER_ROW }, (_, j) => {
                    const paso = offset + j
                    const estaActivo = activos.has(paso)
                    const esCursor = pasoCursor === paso
                    return (
                      <div
                        key={paso}
                        className={[
                          'pattern-grid__cell',
                          estaActivo ? info.clase : 'pattern-grid__cell--inactivo',
                          esCursor ? 'pattern-grid__cell--cursor' : '',
                        ].filter(Boolean).join(' ')}
                        aria-hidden="true"
                        title={`Paso ${paso + 1}${estaActivo ? ` — ${info.label}` : ''}`}
                      >
                        {estaActivo && (
                          <span className="pattern-grid__simbolo" aria-hidden="true">
                            {info.simbolo}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )
        })}
      </div>

      {/* Beat markers: cada tiempo ocupa 4 pasos; en la cuadrícula de 8
          columnas quedan dos tiempos por fila (1-2 / 3-4) */}
      <div className="pattern-grid__beats" aria-hidden="true">
        {[1, 2, 3, 4].map((beat) => (
          <span key={beat} className="pattern-grid__beat-label">
            {beat}
          </span>
        ))}
      </div>
    </div>
  )
}

// Suppress unused variable warning for STEPS constant used as documentation
void STEPS
