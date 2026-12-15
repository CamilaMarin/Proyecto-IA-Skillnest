import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import ProgressPage from '../pages/ProgressPage'
import { server } from '../mocks/server'

describe('ProgressPage', () => {
  it('shows loading spinner initially', () => {
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    expect(screen.getByRole('status', { name: /cargando progreso/i })).toBeInTheDocument()
  })

  it('shows progress records after load', async () => {
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })
    // Escala de dificultad: texto «Dificultad 3 de 5»
    expect(screen.getByText(/dificultad 3 de 5/i)).toBeInTheDocument()
  })

  it('shows empty state when no records', async () => {
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json({ registros: [] })
      )
    )
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/no tienes registros de progreso/i)).toBeInTheDocument()
    })
  })

  it('shows error state on API failure', async () => {
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json({ codigo: 'desconocido', mensaje: 'Error' }, { status: 500 })
      )
    )
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('muestra la tarjeta de adaptación cuando hay registros', async () => {
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })
    // Título de la tarjeta
    expect(screen.getByText(/regla de adaptación/i)).toBeInTheDocument()
    // Texto que menciona las tres autoevaluaciones recientes
    expect(screen.getByText(/tres autoevaluaciones más recientes/i)).toBeInTheDocument()
    // El límite de tempo se menciona
    expect(screen.getByText(/no se aplica el límite de tempo/i)).toBeInTheDocument()
  })

  it('muestra la tarjeta de adaptación en modo vacío', async () => {
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json({ registros: [] })
      )
    )
    render(<MemoryRouter><ProgressPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/no tienes registros de progreso/i)).toBeInTheDocument()
    })
    expect(screen.getByText(/regla de adaptación/i)).toBeInTheDocument()
    // Estado vacío: propuesta inicial sin ajuste
    expect(screen.getByText(/propuesta inicial sin ajuste por progreso/i)).toBeInTheDocument()
  })
})
