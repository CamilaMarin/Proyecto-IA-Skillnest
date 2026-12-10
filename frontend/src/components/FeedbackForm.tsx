import { useState, useId } from 'react'
import type { Feedback } from '../api/types'
import type { AppError } from '../api/errors'
import Button from './Button'
import ErrorBanner from './ErrorBanner'
import './FeedbackForm.css'

interface FeedbackFormProps {
  sesionObjetivo: string
  enviando: boolean
  exito: boolean
  error: AppError | null
  onSubmit: (datos: Feedback) => void
  onVerProgreso: () => void
  /** Acción de cierre/omisión opcional (p. ej. «Ahora no» en el modal). */
  onOmitir?: () => void
  /** Etiqueta del botón de omisión en el formulario. */
  textoOmitir?: string
  /** Etiqueta del botón de cierre tras el éxito. */
  textoCerrarExito?: string
}

export default function FeedbackForm({
  sesionObjetivo,
  enviando,
  exito,
  error,
  onSubmit,
  onVerProgreso,
  onOmitir,
  textoOmitir = 'Ahora no',
  textoCerrarExito = 'Listo',
}: FeedbackFormProps) {
  const idCompletada = useId()
  const idDificultad = useId()
  const idComentario = useId()

  const [completada, setCompletada] = useState<boolean | null>(null)
  const [dificultad, setDificultad] = useState<number | null>(null)
  const [comentario, setComentario] = useState('')
  const [errorLocal, setErrorLocal] = useState('')

  if (exito) {
    return (
      <div className="feedback-form__exito" role="status">
        <p>¡Gracias por registrar tu resultado!</p>
        <div className="feedback-form__exito-acciones">
          <Button variante="secundario" onClick={onVerProgreso}>
            Ver mi progreso
          </Button>
          {onOmitir && (
            <Button variante="primario" onClick={onOmitir}>
              {textoCerrarExito}
            </Button>
          )}
        </div>
      </div>
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (completada === null) {
      setErrorLocal('Indica si completaste la sesión.')
      return
    }
    if (dificultad === null) {
      setErrorLocal('Selecciona un nivel de dificultad.')
      return
    }
    setErrorLocal('')
    onSubmit({
      completada,
      dificultad_percibida: dificultad,
      comentario: comentario.trim() || null,
    })
  }

  return (
    <form className="feedback-form" onSubmit={handleSubmit} noValidate>
      <p className="feedback-form__context">
        Sesión: <strong>{sesionObjetivo}</strong>
      </p>

      {error && <ErrorBanner mensaje={error.mensaje} />}
      {errorLocal && (
        <p className="feedback-form__error" role="alert">{errorLocal}</p>
      )}

      <fieldset className="feedback-form__fieldset">
        <legend className="feedback-form__legend">¿Completaste la sesión?</legend>
        <div className="feedback-form__radio-group">
          <label className="feedback-form__radio-label">
            <input
              type="radio"
              name={idCompletada}
              value="si"
              checked={completada === true}
              onChange={() => setCompletada(true)}
              disabled={enviando}
            />
            Sí
          </label>
          <label className="feedback-form__radio-label">
            <input
              type="radio"
              name={idCompletada}
              value="no"
              checked={completada === false}
              onChange={() => setCompletada(false)}
              disabled={enviando}
            />
            No
          </label>
        </div>
      </fieldset>

      <div className="feedback-form__field">
        <label className="feedback-form__label" id={idDificultad}>
          Dificultad percibida
        </label>
        <div
          className="feedback-form__escala"
          role="group"
          aria-labelledby={idDificultad}
        >
          <span className="feedback-form__escala-label">Muy fácil</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="feedback-form__escala-btn">
              <input
                type="radio"
                name={`${idDificultad}-valor`}
                value={n}
                checked={dificultad === n}
                onChange={() => setDificultad(n)}
                disabled={enviando}
                aria-label={`Dificultad ${n}`}
              />
              <span
                className={`feedback-form__escala-num${dificultad === n ? ' feedback-form__escala-num--activo' : ''}`}
                aria-hidden="true"
              >
                {n}
              </span>
            </label>
          ))}
          <span className="feedback-form__escala-label">Muy difícil</span>
        </div>
      </div>

      <div className="feedback-form__field">
        <label htmlFor={idComentario} className="feedback-form__label">
          Comentario
          <span className="feedback-form__opcional"> — opcional</span>
        </label>
        <textarea
          id={idComentario}
          className="feedback-form__textarea"
          value={comentario}
          onChange={e => setComentario(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="¿Qué salió bien? ¿Qué quieres mejorar?"
          disabled={enviando}
        />
      </div>

      <div className="feedback-form__actions">
        {onOmitir && (
          <Button variante="secundario" onClick={onOmitir} disabled={enviando}>
            {textoOmitir}
          </Button>
        )}
        <Button type="submit" variante="primario" disabled={enviando} aria-busy={enviando}>
          {enviando ? 'Guardando…' : 'Guardar mi resultado'}
        </Button>
      </div>
    </form>
  )
}
