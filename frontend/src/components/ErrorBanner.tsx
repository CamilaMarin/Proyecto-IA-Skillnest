import './ErrorBanner.css'

interface ErrorBannerProps {
  mensaje: string
  onReintentar?: () => void
}

export default function ErrorBanner({ mensaje, onReintentar }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <p className="error-banner__mensaje">{mensaje}</p>
      {onReintentar && (
        <button
          type="button"
          className="error-banner__btn"
          onClick={onReintentar}
        >
          Reintentar
        </button>
      )}
    </div>
  )
}
