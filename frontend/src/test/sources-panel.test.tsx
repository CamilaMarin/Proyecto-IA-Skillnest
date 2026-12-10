import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SourcesPanel from '../components/SourcesPanel'

describe('SourcesPanel', () => {
  it('muestra tildes cuando el modelo devuelve acentos percent-encoded en Latin-1', () => {
    render(
      <SourcesPanel
        respuesta="Se utilizo el contexto del cat%e1logo para la sesi%f3n."
        fuentes={{ '1': 'Cat%e1logo propio de RhythmMentor' }}
      />,
    )

    expect(screen.getByText(/catálogo para la sesión/i)).toBeInTheDocument()
    expect(screen.getByText('Catálogo propio de RhythmMentor')).toBeInTheDocument()
    expect(screen.queryByText(/%e1|%f3/i)).not.toBeInTheDocument()
  })

  it('muestra el texto de abstención de la respuesta y el aviso de respaldo, sin inventar fuentes', () => {
    render(
      <SourcesPanel
        respuesta="No encontré información de respaldo suficiente para este objetivo."
        fuentes={{}}
      />,
    )

    // El texto de abstención devuelto en `respuesta` es visible
    expect(
      screen.getByText(/suficiente para este objetivo/i),
    ).toBeInTheDocument()
    // Aviso claro de ausencia de respaldo
    expect(
      screen.getByText(/respaldo para este objetivo/i),
    ).toBeInTheDocument()
    // No fabrica sección de fuentes
    expect(screen.queryByText('Fuentes')).not.toBeInTheDocument()
  })
})
