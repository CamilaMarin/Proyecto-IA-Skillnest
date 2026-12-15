import type { Ejercicio } from '../api/types'
import ExerciseCard from './ExerciseCard'
import './ExerciseList.css'

interface ExerciseListProps {
  ejercicios: Ejercicio[]
  tempoBpm: number
}

export default function ExerciseList({ ejercicios, tempoBpm }: ExerciseListProps) {
  if (ejercicios.length === 0) {
    return (
      <div className="exercise-list__vacio" role="alert">
        La sesión no contiene ejercicios. Intenta generar otra propuesta.
      </div>
    )
  }

  return (
    <ol className="exercise-list" aria-label="Ejercicios de la sesión">
      {ejercicios.map((ej, i) => (
        <li key={i} className="exercise-list__item">
          <ExerciseCard ejercicio={ej} index={i} tempoBpm={tempoBpm} />
        </li>
      ))}
    </ol>
  )
}
