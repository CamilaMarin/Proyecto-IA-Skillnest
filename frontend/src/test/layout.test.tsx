import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Layout from '../components/Layout'

describe('Layout navigation', () => {
  it('renders three nav links', () => {
    render(
      <MemoryRouter initialEntries={['/practica']}>
        <Layout />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Mi práctica' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mis sesiones' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Progreso' })).toBeInTheDocument()
  })

  it('renders the brand name', () => {
    render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>
    )
    expect(screen.getByText('RhythmMentor')).toBeInTheDocument()
  })
})
