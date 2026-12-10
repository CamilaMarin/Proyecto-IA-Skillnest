import type { ReactNode } from 'react'
import './SourcesPanel.css'

// Algunos modelos devuelven vocales acentuadas como escapes percent-encoded
// de Latin-1 (p. ej. cat%e1logo); conviértelos solo cuando sean diacríticos.
const ACENTOS_PERCENT: Record<string, string> = {
  e1: 'á', e9: 'é', ed: 'í', f3: 'ó', fa: 'ú', fc: 'ü', f1: 'ñ',
  c1: 'Á', c9: 'É', cd: 'Í', d3: 'Ó', da: 'Ú', dc: 'Ü', d1: 'Ñ',
  bf: '¿', a1: '¡', e7: 'ç', c7: 'Ç',
}

function normalizarAcentosPercent(texto: string): string {
  return texto.replace(/%([0-9a-f]{2})/gi, (escape, byte: string) =>
    ACENTOS_PERCENT[byte.toLowerCase()] ?? escape,
  )
}

interface SourcesPanelProps {
  respuesta: string
  fuentes: Record<string, string>
}

/** Replace [n] markers in text with <sup> anchors */
function renderizarRespuesta(texto: string, fuentes: Record<string, string>): ReactNode {
  if (!texto) return null
  const partes = texto.split(/(\[\d+\])/g)
  return partes.map((parte, i) => {
    const match = parte.match(/^\[(\d+)\]$/)
    if (match) {
      const n = match[1]
      if (fuentes[n]) {
        return (
          <sup key={i}>
            <a href={`#fuente-${n}`} className="sources-panel__cite">
              [{n}]
            </a>
          </sup>
        )
      }
      return <sup key={i}>[{n}]</sup>
    }
    return parte
  })
}

export default function SourcesPanel({ respuesta, fuentes }: SourcesPanelProps) {
  const tieneFuentes = Object.keys(fuentes).length > 0
  const respuestaVisible = normalizarAcentosPercent(respuesta)

  return (
    <section className="sources-panel" aria-labelledby="sources-panel-titulo">
      <h2 id="sources-panel-titulo" className="sources-panel__titulo">
        Notas del mentor
      </h2>

      {respuestaVisible && (
        <p className="sources-panel__respuesta">
          {renderizarRespuesta(respuestaVisible, fuentes)}
        </p>
      )}

      {!tieneFuentes && (
        <div className="sources-panel__abstencion" role="note">
          <p>
            No encontré información de respaldo para este objetivo. La rutina sigue siendo una propuesta generada con los parámetros que ingresaste, pero no está validada por el material de RhythmMentor.
          </p>
          <p>
            Incorporar fuentes pertinentes para más objetivos podría ayudar al mentor a encontrar respaldo en una mayor variedad de consultas.
          </p>
        </div>
      )}

      {tieneFuentes && (
        <div className="sources-panel__fuentes">
          <h3 className="sources-panel__fuentes-titulo">Fuentes</h3>
          <ol className="sources-panel__fuentes-lista">
            {Object.entries(fuentes).map(([n, texto]) => (
              <li key={n} id={`fuente-${n}`} className="sources-panel__fuente">
                <span className="sources-panel__fuente-num">[{n}]</span>
                <span className="sources-panel__fuente-texto">{normalizarAcentosPercent(texto)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
