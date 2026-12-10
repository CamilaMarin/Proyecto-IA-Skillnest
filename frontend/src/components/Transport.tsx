import { useId } from 'react'
import Button from './Button'
import type { EstadoReproduccion } from '../audio/useDrumPlayer'
import './Transport.css'

interface TransportProps {
  estado: EstadoReproduccion
  bpm: number
  onBpmChange: (bpm: number) => void
  onIniciar: () => void
  onPausar: () => void
  onReanudar: () => void
  onDetener: () => void
  audioNoDisponible: boolean
}

export default function Transport({
  estado,
  bpm,
  onBpmChange,
  onIniciar,
  onPausar,
  onReanudar,
  onDetener,
  audioNoDisponible,
}: TransportProps) {
  const idSlider = useId()
  const isPlaying = estado === 'playing'
  const isPaused = estado === 'paused'
  const textoEstado = isPlaying
    ? 'Reproduciendo…'
    : isPaused
      ? 'En pausa'
      : 'Parado'

  if (audioNoDisponible) {
    return (
      <div className="transport transport--unavailable" role="note">
        El audio no está disponible en este navegador. Puedes seguir el patrón visualmente.
      </div>
    )
  }

  return (
    <div className="transport">
      <div className="transport__controls">
        {!isPlaying && !isPaused && (
          <Button
            variante="primario"
            onClick={onIniciar}
            aria-label="Iniciar reproducción"
            className="transport__play-btn"
          >
            Reproducir
          </Button>
        )}
        {isPlaying && (
          <Button
            variante="secundario"
            onClick={onPausar}
            aria-label="Pausar reproducción"
            className="transport__play-btn"
          >
            Pausar
          </Button>
        )}
        {isPaused && (
          <Button
            variante="primario"
            onClick={onReanudar}
            aria-label="Reanudar reproducción"
            className="transport__play-btn"
          >
            Reanudar
          </Button>
        )}
        {(isPlaying || isPaused) && (
          <Button
            variante="secundario"
            onClick={onDetener}
            aria-label="Detener reproducción"
            className="transport__play-btn"
          >
            Detener
          </Button>
        )}

        <div className="transport__bpm">
          <label htmlFor={idSlider} className="transport__bpm-label">
            Tempo: <strong>{bpm} BPM</strong>
          </label>
          <input
            id={idSlider}
            type="range"
            className="transport__slider"
            min={40}
            max={200}
            step={5}
            value={bpm}
            onChange={e => onBpmChange(Number(e.target.value))}
            aria-label={`Tempo en BPM: ${bpm}`}
          />
        </div>
      </div>

      <div
        className="transport__status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {textoEstado}
      </div>
    </div>
  )
}
