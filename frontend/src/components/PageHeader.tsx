import './PageHeader.css'

interface PageHeaderProps {
  titulo: string
  subtitulo?: string
}

export default function PageHeader({ titulo, subtitulo }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1 className="page-header__titulo">{titulo}</h1>
      {subtitulo && <p className="page-header__subtitulo">{subtitulo}</p>}
    </header>
  )
}
