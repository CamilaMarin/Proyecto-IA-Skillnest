import type { Ejercicio } from '../api/types'
import Card from './Card'
import PatternGrid from './PatternGrid'
import Transport from './Transport'
import { useDrumPlayer } from '../audio/useDrumPlayer'
import './ExerciseCard.css'

interface ExerciseCardProps {
  ejercicio: Ejercicio
  index: number
  tempoBpm: number
}

export default function ExerciseCard({ ejercicio, index, tempoBpm }: ExerciseCardProps) {
  const bpmInicial = ejercicio.patron?.bpm ?? ejercicio.tempo_bpm ?? tempoBpm
  const player = useDrumPlayer(ejercicio.patron, bpmInicial)

  return (
    <Card className={`exercise-card${player.estado === 'playing' ? ' exercise-card--activo' : ''}`}>
      <div className="exercise-list__header">
        <span className="exercise-list__num" aria-hidden="true">{index + 1}</span>
        <h3 className="exercise-list__nombre">{ejercicio.nombre}</h3>
        <div className="exercise-list__meta">
          <span className="exercise-list__meta-item">
            <span className="exercise-list__meta-label">Duración</span>
            {ejercicio.duracion_minutos} min
          </span>
          <span className="exercise-list__meta-item">
            <span className="exercise-list__meta-label">Tempo</span>
            {bpmInicial} BPM
          </span>
        </div>
      </div>

      {ejercicio.instrucciones && (
        <p className="exercise-list__instrucciones">{ejercicio.instrucciones}</p>
      )}

      {ejercicio.patron ? (
        <>
          <PatternGrid
            patron={ejercicio.patron}
            pasoCursor={player.pasoCursor}
            aria-label={`Patrón de ${ejercicio.nombre}`}
          />
          <Transport
            estado={player.estado}
            bpm={player.bpm}
            onBpmChange={player.setBpm}
            onIniciar={player.iniciar}
            onPausar={player.pausar}
            onReanudar={player.reanudar}
            onDetener={player.detener}
            audioNoDisponible={player.audioNoDisponible}
          />
        </>
      ) : (
        <p className="exercise-list__sin-patron">
          Este ejercicio no incluye patrón gráfico. Sigue las instrucciones de texto.
        </p>
      )}
    </Card>
  )
}
