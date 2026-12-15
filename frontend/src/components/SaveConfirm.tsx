import { useEffect, useRef } from 'react'
import type { SesionGenerada } from '../api/types'
import type { AppError } from '../api/errors'
import Button from './Button'
import ErrorBanner from './ErrorBanner'
import './SaveConfirm.css'

interface SaveConfirmProps {
  sesion: SesionGenerada
  saving: boolean
  error: AppError | null
  onConfirmar: () => void
  onCancelar: () => void
}

export default function SaveConfirm({
  sesion,
  saving,
  error,
  onConfirmar,
  onCancelar,
}: SaveConfirmProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const confirmBtnRef = useRef<HTMLButtonElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  // Focus trap and initial focus
  useEffect(() => {
    confirmBtnRef.current?.focus()

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancelar()
        return
      }
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled])',
        )
        if (!focusable || focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancelar])

  return (
    <div className="save-confirm__overlay" role="presentation">
      <div
        ref={dialogRef}
        className="save-confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-confirm-titulo"
        aria-describedby="save-confirm-descripcion"
      >
        <h2 id="save-confirm-titulo" className="save-confirm__titulo">
          ¿Guardar esta sesión?
        </h2>
        <p id="save-confirm-descripcion" className="save-confirm__desc">
          Esta sesión aparecerá en Mis sesiones y sus datos ayudarán a adaptar propuestas futuras.
        </p>

        <dl className="save-confirm__resumen">
          <div className="save-confirm__resumen-item">
            <dt>Objetivo</dt>
            <dd>{sesion.objetivo}</dd>
          </div>
          <div className="save-confirm__resumen-item">
            <dt>Duración</dt>
            <dd>{sesion.duracion_total_minutos} minutos</dd>
          </div>
          <div className="save-confirm__resumen-item">
            <dt>Ejercicios</dt>
            <dd>{sesion.ejercicios.length}</dd>
          </div>
        </dl>

        {error && <ErrorBanner mensaje={error.mensaje} />}

        <div className="save-confirm__actions">
          <Button
            ref={cancelBtnRef}
            variante="secundario"
            onClick={onCancelar}
            disabled={saving}
          >
            Volver a revisar
          </Button>
          <Button
            ref={confirmBtnRef}
            variante="primario"
            onClick={onConfirmar}
            disabled={saving}
            aria-busy={saving}
          >
            {saving ? 'Guardando…' : 'Confirmar y guardar'}
          </Button>
        </div>
      </div>
    </div>
  )
}
