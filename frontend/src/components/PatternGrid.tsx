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

// Etiquetas de cuenta rítmica: 1 e & a 2 e & a 3 e & a 4 e & a
const GRUPOS: Array<{ beat: string; subs: string[] }> = [
  { beat: '1', subs: ['e', '&', 'a'] },
  { beat: '2', subs: ['e', '&', 'a'] },
  { beat: '3', subs: ['e', '&', 'a'] },
  { beat: '4', subs: ['e', '&', 'a'] },
]

const STEPS = 16

interface PatternGridProps {
  patron: PatronRitmico
  pasoCursor: number | null
  'aria-label'?: string
}

/**
 * Convierte el índice de paso (0-15) a la columna CSS del grid compartido.
 *
 * Grid de columnas (1-indexed):
 *   1: etiqueta (span 2 con gap-label)
 *   2: gap-label
 *   3-6:  pasos 0-3
 *   7:    separador grupo
 *   8-11: pasos 4-7
 *   12:   separador grupo
 *   13-16: pasos 8-11
 *   17:   separador grupo
 *   18-21: pasos 12-15
 *
 * column-gap se aplica entre columnas de celda; los separadores son columnas vacías.
 */
function colPaso(paso: number): number {
  const grupo = Math.floor(paso / 4)       // 0,1,2,3
  const dentroGrupo = paso % 4             // 0,1,2,3
  // Columnas 1 y 2 son etiqueta+gap.
  // Cada grupo de 4 celdas ocupa 4 columnas, precedido por 1 col de separador
  // excepto el primer grupo.
  // Primer grupo: columnas 3-6; sep: col 7
  // Segundo grupo: columnas 8-11; sep: col 12
  // Tercer grupo: columnas 13-16; sep: col 17
  // Cuarto grupo: columnas 18-21
  const baseGrupo = 3 + grupo * 5          // 3, 8, 13, 18
  return baseGrupo + dentroGrupo           // 3-6, 8-11, 13-16, 18-21
}

export default function PatternGrid({
  patron,
  pasoCursor,
  'aria-label': ariaLabel,
}: PatternGridProps) {
  if (patron.pistas.length === 0) {
    return (
      <div className="pattern-grid__vacio">
        No incluye patrón gráfico.
      </div>
    )
  }

  return (
    <div
      className="pattern-grid"
      role="img"
      aria-label={ariaLabel ?? `Patrón ${patron.compas}, ${patron.bpm} BPM`}
    >
      {/* Leyenda de instrumentos */}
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

      {/* Contenedor desplazable: contiene el grid unificado */}
      <div className="pattern-grid__scroll-wrapper">

        {/*
          Un único grid CSS que abarca cuenta + pistas.
          Cada fila (cuenta y cada pista) usa display:contents,
          por lo que sus hijos directos se colocan en el grid padre.
          Esto garantiza alineación exacta sin importar el tamaño.
        */}
        <div className="pattern-grid__inner">

          {/* ── Fila de cuenta rítmica ── */}
          <div className="pattern-grid__count-row" aria-hidden="true">
            {/* Columnas 1-2: etiqueta + gap */}
            <span className="pattern-grid__count-spacer" />

            {GRUPOS.map((grupo, gi) => (
              <>
                {/* Separador de grupo (excepto el primero) */}
                {gi > 0 && <span key={`sep-c-${gi}`} className="pattern-grid__count-sep" />}
                {/* Beat label */}
                <span
                  key={`beat-${gi}`}
                  className="pattern-grid__count-label pattern-grid__count-label--beat"
                >
                  {grupo.beat}
                </span>
                {/* Sub-division labels */}
                {grupo.subs.map((sub, si) => (
                  <span key={`sub-${gi}-${si}`} className="pattern-grid__count-label">
                    {sub}
                  </span>
                ))}
              </>
            ))}
          </div>

          {/* ── Filas de pistas ── */}
          {patron.pistas.map((pista) => {
            const info = infoInstrumento(pista.instrumento)
            const activos = new Set(pista.pasos)

            return (
              <div key={pista.instrumento} className="pattern-grid__track">
                {/* Columnas 1-2: etiqueta + gap */}
                <span className="pattern-grid__track-label" aria-hidden="true">
                  {info.label}
                </span>

                {GRUPOS.map((_, gi) => (
                  <>
                    {/* Separador de grupo */}
                    {gi > 0 && (
                      <span key={`sep-t-${pista.instrumento}-${gi}`} className="pattern-grid__track-sep" />
                    )}
                    {/* 4 celdas del grupo */}
                    {[0, 1, 2, 3].map((offset) => {
                      const paso = gi * 4 + offset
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
                  </>
                ))}
              </div>
            )
          })}

        </div>
      </div>
    </div>
  )
}

// Documentación: la grilla usa 16 subdivisiones fijas en 4/4
void STEPS
void colPaso
