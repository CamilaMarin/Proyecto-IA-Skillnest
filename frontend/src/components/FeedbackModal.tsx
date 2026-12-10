import { useEffect, useRef } from 'react'
import type { Feedback, SesionGuardada } from '../api/types'
import type { AppError } from '../api/errors'
import FeedbackForm from './FeedbackForm'
import './FeedbackModal.css'

interface FeedbackModalProps {
  sesion: SesionGuardada
  enviando: boolean
  exito: boolean
  error: AppError | null
  onSubmit: (datos: Feedback) => void
  onVerProgreso: () => void
  onCerrar: () => void
}

/**
 * Modal «¿Cómo te fue?». Tras guardar una sesión se redirige a Mis sesiones
 * y este modal se abre allí; también sirve para reaperturas. El botón de
 * omisión vive junto al «Guardar mi resultado», sin barra fija inferior.
 */
export default function FeedbackModal({
  sesion,
  enviando,
  exito,
  error,
  onSubmit,
  onVerProgreso,
  onCerrar,
}: FeedbackModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Foco inicial: primer control del formulario (o el botón al haber éxito)
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'input:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href]',
    )
    if (focusable && focusable.length > 0) {
      focusable[0].focus()
    }
  }, [exito])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !enviando) {
        onCerrar()
        return
      }
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'input:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href]',
        )
        if (!focusable || focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else if (document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCerrar, enviando])

  return (
    <div className="feedback-modal__overlay" role="presentation">
      <div
        ref={dialogRef}
        className="feedback-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-titulo"
      >
        <h2 id="feedback-modal-titulo" className="feedback-modal__titulo">
          ¿Cómo te fue?
        </h2>
        <FeedbackForm
          sesionObjetivo={sesion.objetivo}
          enviando={enviando}
          exito={exito}
          error={error}
          onSubmit={onSubmit}
          onVerProgreso={onVerProgreso}
          onOmitir={onCerrar}
          textoOmitir="Ahora no"
          textoCerrarExito="Listo"
        />
      </div>
    </div>
  )
}
