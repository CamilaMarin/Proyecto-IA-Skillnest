import { useState, type ReactNode } from 'react'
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

// Frases de relleno dirigidas al sistema que no deben aparecer en la UI.
const FRASES_SISTEMA = [
  /el contexto recuperado indica/gi,
  /según el contexto recuperado/gi,
  /basándome en el contexto/gi,
  /de acuerdo con el contexto/gi,
]

function limpiarRespuesta(texto: string): string {
  let resultado = texto
  for (const patron of FRASES_SISTEMA) {
    resultado = resultado.replace(patron, '')
  }
  // Eliminar espacios dobles y comas/punto y coma iniciales que queden al borrar frases
  resultado = resultado.replace(/^\s*[,;]\s*/gm, '').replace(/  +/g, ' ').trim()
  // Si el texto empieza con una cláusula subordinada («que …», «porque …», «aunque …»)
  // es señal de que el modelo emitió un fragmento incompleto; descartar esa primera oración.
  resultado = resultado.replace(/^(que|porque|aunque|pues|si bien|ya que)\s+[^.!?]*[.!?]\s*/i, '')
  // Capitalizar la primera letra si quedó minúscula tras la limpieza
  if (resultado.length > 0) {
    resultado = resultado.charAt(0).toUpperCase() + resultado.slice(1)
  }
  return resultado.trim()
}

interface SourcesPanelProps {
  respuesta: string
  fuentes: Record<string, string>
}

/**
 * Desplaza suavemente hasta el elemento de fuente indicado.
 * Se usa en lugar de href="#fuente-n" para evitar que HashRouter
 * interprete el fragmento como una ruta de navegación.
 */
function scrollHaciaFuente(e: React.MouseEvent, id: string) {
  e.preventDefault()
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    el.focus({ preventScroll: true })
  }
}

/**
 * Reemplaza los marcadores [n] del texto por superíndices clicables.
 * Solo se enlaza un marcador si su clave existe en `fuentes`; de lo
 * contrario se muestra como texto plano para no confundir al lector.
 * El backend ya garantiza claves canónicas y únicas; no se deduplica aquí.
 */
function renderizarRespuesta(texto: string, fuentes: Record<string, string>): ReactNode {
  if (!texto) return null
  const partes = texto.split(/(\[\d+\])/g)
  return partes.map((parte, i) => {
    const match = parte.match(/^\[(\d+)\]$/)
    if (match) {
      const n = match[1]
      const idFuente = `fuente-${n}`
      if (fuentes[n] !== undefined) {
        return (
          <sup key={i}>
            <a
              href={`#${idFuente}`}
              className="sources-panel__cite"
              onClick={(e) => scrollHaciaFuente(e, idFuente)}
            >
              [{n}]
            </a>
          </sup>
        )
      }
      // Cita sin fuente correspondiente — mostrar como texto para transparencia
      return <sup key={i}>[{n}]</sup>
    }
    return parte
  })
}

// Límite de caracteres para truncar la respuesta en la vista inicial.
const LIMITE_CARACTERES = 300

export default function SourcesPanel({ respuesta, fuentes }: SourcesPanelProps) {
  const [expandida, setExpandida] = useState(false)

  // El backend ya devuelve claves canónicas agrupadas por source_id.
  // No se deduplica ni renumera: se conservan todas las entradas tal como llegan.
  const tieneFuentes = Object.keys(fuentes).length > 0

  const respuestaNormalizada = normalizarAcentosPercent(limpiarRespuesta(respuesta))

  const esLarga = respuestaNormalizada.length > LIMITE_CARACTERES
  const textoVisible = !expandida && esLarga
    ? respuestaNormalizada.slice(0, LIMITE_CARACTERES).trimEnd() + '…'
    : respuestaNormalizada

  // Ordenar las fuentes por clave numérica para presentación consistente
  const fuentesOrdenadas = Object.entries(fuentes).sort(
    ([a], [b]) => parseInt(a, 10) - parseInt(b, 10),
  )

  return (
    <section className="sources-panel" aria-labelledby="sources-panel-titulo">
      <h2 id="sources-panel-titulo" className="sources-panel__titulo">
        Notas del mentor
      </h2>

      {respuestaNormalizada && (
        <div className="sources-panel__respuesta-wrapper">
          <p className="sources-panel__respuesta">
            {renderizarRespuesta(textoVisible, fuentes)}
          </p>
          {esLarga && (
            <button
              type="button"
              className="sources-panel__ver-mas"
              onClick={() => setExpandida((v) => !v)}
              aria-expanded={expandida}
            >
              {expandida ? 'Ver menos' : 'Ver más'}
            </button>
          )}
        </div>
      )}

      {!tieneFuentes && (
        <div className="sources-panel__abstencion" role="note">
          <p>
            No encontré información de respaldo para este objetivo. La rutina sigue siendo una propuesta generada con los parámetros que ingresaste, pero no está validada por el material de RhythmMentor.
          </p>
        </div>
      )}

      {tieneFuentes && (
        <div className="sources-panel__fuentes">
          <h3 className="sources-panel__fuentes-titulo">Fuentes</h3>
          <ol className="sources-panel__fuentes-lista">
            {fuentesOrdenadas.map(([n, texto]) => (
              <li key={n} id={`fuente-${n}`} className="sources-panel__fuente" tabIndex={-1}>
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
