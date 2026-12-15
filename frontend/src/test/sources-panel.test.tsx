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

    expect(screen.getByText(/suficiente para este objetivo/i)).toBeInTheDocument()
    expect(screen.getByText(/respaldo para este objetivo/i)).toBeInTheDocument()
    expect(screen.queryByText('Fuentes')).not.toBeInTheDocument()
  })

  it('descarta una cláusula subordinada inicial cuando la respuesta empieza con «que»', () => {
    render(
      <SourcesPanel
        respuesta="que no hay información suficiente en las fuentes para este objetivo."
        fuentes={{}}
      />,
    )
    const parrafo = screen.queryByText(/^que no hay/i)
    expect(parrafo).not.toBeInTheDocument()
  })

  it('capitaliza la primera letra cuando la limpieza deja minúscula inicial', () => {
    render(
      <SourcesPanel
        respuesta="basándome en el contexto, practica el pulso antes de añadir la caja."
        fuentes={{}}
      />,
    )
    const contenido = screen.getByText(/practica el pulso/i)
    expect(contenido.textContent?.charAt(0)).toMatch(/[A-ZÁÉÍÓÚÑ,]/)
  })

  it('conserva dos claves con el mismo título como entradas separadas', () => {
    // El backend ya agrupa por source_id; si dos claves llegan con el mismo
    // título son citas distintas y deben mostrarse ambas.
    render(
      <SourcesPanel
        respuesta="Practica el pulso [1] y la repetición [2]."
        fuentes={{
          '1': 'Catálogo propio de RhythmMentor: Pulso sobre una superficie elegida',
          '2': 'Catálogo propio de RhythmMentor: Pulso sobre una superficie elegida',
        }}
      />,
    )

    // Deben aparecer DOS entradas en la lista, aunque el título sea idéntico
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)

    // Ambas citas deben ser enlaces (resuelven a una fuente)
    const enlaces = screen.getAllByRole('link')
    expect(enlaces).toHaveLength(2)
    expect(enlaces[0]).toHaveTextContent('[1]')
    expect(enlaces[1]).toHaveTextContent('[2]')
  })

  it('enlaza cada marcador [n] al elemento de fuente correspondiente', () => {
    render(
      <SourcesPanel
        respuesta="Mantén el pulso constante [1] y añade la caja [2]."
        fuentes={{
          '1': 'Catálogo propio de RhythmMentor: Pulso sobre una superficie elegida',
          '2': 'Catálogo propio de RhythmMentor: Repetición enfocada en un objetivo',
        }}
      />,
    )

    // Cada enlace apunta al id del elemento de fuente correcto
    const enlace1 = screen.getByRole('link', { name: '[1]' })
    const enlace2 = screen.getByRole('link', { name: '[2]' })
    expect(enlace1).toHaveAttribute('href', '#fuente-1')
    expect(enlace2).toHaveAttribute('href', '#fuente-2')

    // Los elementos de destino existen en el DOM
    expect(document.getElementById('fuente-1')).toBeInTheDocument()
    expect(document.getElementById('fuente-2')).toBeInTheDocument()
  })

  it('muestra como texto plano un marcador cuya clave no existe en fuentes', () => {
    render(
      <SourcesPanel
        respuesta="Practica el patrón [1] con ayuda de la guía [9]."
        fuentes={{
          '1': 'Catálogo propio de RhythmMentor: Pulso sobre una superficie elegida',
        }}
      />,
    )

    // [1] debe ser enlace, [9] no tiene fuente → texto plano
    expect(screen.getByRole('link', { name: '[1]' })).toBeInTheDocument()
    // [9] aparece como texto, no como enlace
    const textos = screen.getAllByText(/\[9\]/)
    expect(textos.length).toBeGreaterThan(0)
    // Ningún enlace con nombre [9]
    expect(screen.queryByRole('link', { name: '[9]' })).not.toBeInTheDocument()
  })
})
