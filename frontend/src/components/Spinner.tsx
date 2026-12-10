import './Spinner.css'

interface SpinnerProps {
  label?: string
}

export default function Spinner({ label = 'Cargando…' }: SpinnerProps) {
  return (
    <div className="spinner" role="status" aria-label={label}>
      <div className="spinner__ring" aria-hidden="true" />
      <span className="spinner__text">{label}</span>
    </div>
  )
}
