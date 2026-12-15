import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PatternGrid from '../components/PatternGrid'
import type { PatronRitmico } from '../api/types'

const PATRON_BASICO: PatronRitmico = {
  compas: '4/4',
  subdivisiones_por_compas: 16,
  bpm: 70,
  pistas: [
    { instrumento: 'hi_hat', pasos: [0, 2, 4, 6, 8, 10, 12, 14] },
    { instrumento: 'kick', pasos: [0, 8] },
    { instrumento: 'snare', pasos: [4, 12] },
  ],
}

const PATRON_VACIO: PatronRitmico = {
  compas: '4/4',
  subdivisiones_por_compas: 16,
  bpm: 70,
  pistas: [],
}

const PATRON_DESCONOCIDO: PatronRitmico = {
  compas: '4/4',
  subdivisiones_por_compas: 16,
  bpm: 70,
  pistas: [
    { instrumento: 'cowbell', pasos: [0, 4, 8, 12] },
  ],
}

describe('PatternGrid', () => {
  it('renders legend with instrument names', () => {
    render(<PatternGrid patron={PATRON_BASICO} pasoCursor={null} />)
    // Each label appears in both the legend and the track header
    expect(screen.getAllByText('Hi-hat').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Bombo').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Caja').length).toBeGreaterThan(0)
  })

  it('shows empty state when pistas is empty', () => {
    render(<PatternGrid patron={PATRON_VACIO} pasoCursor={null} />)
    expect(screen.getByText(/no incluye patrón gráfico/i)).toBeInTheDocument()
  })

  it('shows unknown instrument label for unrecognized instruments', () => {
    render(<PatternGrid patron={PATRON_DESCONOCIDO} pasoCursor={null} />)
    // Falls back to instrument name as label (appears in legend and track header)
    expect(screen.getAllByText('cowbell').length).toBeGreaterThan(0)
  })

  it('renders an img role with accessible label', () => {
    render(<PatternGrid patron={PATRON_BASICO} pasoCursor={null} aria-label="Patrón de prueba" />)
    expect(screen.getByRole('img', { name: 'Patrón de prueba' })).toBeInTheDocument()
  })
})
