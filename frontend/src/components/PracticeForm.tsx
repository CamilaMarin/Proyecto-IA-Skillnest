import { useState, useId } from 'react'
import type { SolicitudGenerar } from '../api/types'
import type { AppError } from '../api/errors'
import Button from './Button'
import ErrorBanner from './ErrorBanner'
import Spinner from './Spinner'
import './PracticeForm.css'

const EJEMPLOS_OBJETIVO = [
  'Coordinar bombo y caja',
  'Mantener el pulso constante',
  'Tocar el hi-hat en corcheas',
  'Independencia de extremidades',
  'Calentamiento antes de ensayar',
]

interface PracticeFormProps {
  onSubmit: (datos: SolicitudGenerar) => void
  generando: boolean
  error: AppError | null
  valorInicialObjetivo?: string
}

export default function PracticeForm({
  onSubmit,
  generando,
  error,
  valorInicialObjetivo = '',
}: PracticeFormProps) {
  const idNivel = useId()
  const idObjetivo = useId()
  const idDuracion = useId()
  const idTempo = useId()

  const [nivel, setNivel] = useState('principiante')
  const [objetivo, setObjetivo] = useState(valorInicialObjetivo)
  const [duracion, setDuracion] = useState(20)
  const [tempo, setTempo] = useState<number | ''>(70)
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({})

  function validar(): boolean {
    const nuevosErrores: Record<string, string> = {}
    if (!objetivo.trim() || objetivo.trim().length < 3) {
      nuevosErrores.objetivo = 'Escribe al menos 3 caracteres describiendo qué quieres practicar.'
    } else if (objetivo.length > 500) {
      nuevosErrores.objetivo = 'El objetivo no puede superar los 500 caracteres.'
    }
    if (!duracion || duracion < 1 || duracion > 240) {
      nuevosErrores.duracion = 'La duración debe estar entre 1 y 240 minutos.'
    }
    if (tempo !== '' && (tempo < 1 || tempo > 300)) {
      nuevosErrores.tempo = 'El tempo debe estar entre 1 y 300 BPM.'
    }
    setErroresCampo(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (generando) return
    if (!validar()) return
    onSubmit({
      nivel,
      objetivo: objetivo.trim(),
      duracion_total_minutos: duracion,
      tempo_inicial_bpm: tempo === '' ? null : tempo,
    })
  }

  return (
    <form className="practice-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <ErrorBanner mensaje={error.mensaje} />
      )}

      {/* Errors from campo-level API feedback */}
      {error?.campos?.map(c => (
        <p key={c.campo} className="practice-form__campo-error" role="alert">
          {c.campo}: {c.problema}
        </p>
      ))}

      <div className="practice-form__field">
        <label htmlFor={idNivel} className="practice-form__label">
          Nivel
        </label>
        <select
          id={idNivel}
          className="practice-form__select"
          value={nivel}
          onChange={e => setNivel(e.target.value)}
          disabled={generando}
        >
          <option value="principiante">Principiante</option>
          <option value="intermedio">Intermedio</option>
          <option value="avanzado">Avanzado</option>
        </select>
      </div>

      <div className="practice-form__field">
        <label htmlFor={idObjetivo} className="practice-form__label">
          ¿Qué quieres practicar?
        </label>
        <textarea
          id={idObjetivo}
          className={`practice-form__textarea${erroresCampo.objetivo ? ' practice-form__textarea--error' : ''}`}
          value={objetivo}
          onChange={e => setObjetivo(e.target.value)}
          placeholder="Ej.: coordinar bombo y caja"
          rows={3}
          maxLength={500}
          disabled={generando}
          aria-describedby={erroresCampo.objetivo ? `${idObjetivo}-error` : `${idObjetivo}-ayuda`}
          aria-invalid={!!erroresCampo.objetivo}
        />
        {erroresCampo.objetivo ? (
          <span id={`${idObjetivo}-error`} className="practice-form__error" role="alert">
            {erroresCampo.objetivo}
          </span>
        ) : (
          <span id={`${idObjetivo}-ayuda`} className="practice-form__ayuda">
            El mentor usará tu objetivo para buscar material de apoyo.
          </span>
        )}

        <div className="practice-form__ejemplos" aria-label="Ejemplos de objetivos">
          <span className="practice-form__ejemplos-titulo">Ejemplos:</span>
          {EJEMPLOS_OBJETIVO.map(ej => (
            <button
              key={ej}
              type="button"
              className="practice-form__ejemplo-btn"
              onClick={() => setObjetivo(ej)}
              disabled={generando}
            >
              {ej}
            </button>
          ))}
        </div>
      </div>

      <div className="practice-form__row">
        <div className="practice-form__field">
          <label htmlFor={idDuracion} className="practice-form__label">
            Duración total (minutos)
          </label>
          <input
            id={idDuracion}
            type="number"
            className={`practice-form__input${erroresCampo.duracion ? ' practice-form__input--error' : ''}`}
            value={duracion}
            min={1}
            max={240}
            onChange={e => setDuracion(Number(e.target.value))}
            disabled={generando}
            aria-describedby={erroresCampo.duracion ? `${idDuracion}-error` : undefined}
            aria-invalid={!!erroresCampo.duracion}
          />
          {erroresCampo.duracion && (
            <span id={`${idDuracion}-error`} className="practice-form__error" role="alert">
              {erroresCampo.duracion}
            </span>
          )}
        </div>

        <div className="practice-form__field">
          <label htmlFor={idTempo} className="practice-form__label">
            Tempo inicial (BPM)
            <span className="practice-form__opcional"> — opcional</span>
          </label>
          <input
            id={idTempo}
            type="number"
            className={`practice-form__input${erroresCampo.tempo ? ' practice-form__input--error' : ''}`}
            value={tempo}
            min={1}
            max={300}
            onChange={e => setTempo(e.target.value === '' ? '' : Number(e.target.value))}
            disabled={generando}
            aria-describedby={erroresCampo.tempo ? `${idTempo}-error` : undefined}
            aria-invalid={!!erroresCampo.tempo}
          />
          {erroresCampo.tempo && (
            <span id={`${idTempo}-error`} className="practice-form__error" role="alert">
              {erroresCampo.tempo}
            </span>
          )}
        </div>
      </div>

      <div
        className={
          'practice-form__actions' +
          (generando ? ' practice-form__actions--cargando' : '')
        }
      >
        {generando ? (
          <Spinner label="Preparando tu sesión…" />
        ) : (
          <Button type="submit" variante="primario">
            Generar sesión
          </Button>
        )}
      </div>
    </form>
  )
}
