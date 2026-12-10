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
    expect(screen.getByText('3/5 — Moderado')).toBeInTheDocument()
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
    expect(
      screen.getByText(/cómo se adapta tu próxima sesión/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/tres autoevaluaciones más recientes/i),
    ).toBeInTheDocument()
    expect(screen.getByText('4 o 5')).toBeInTheDocument()
    expect(
      screen.getByText(/no se aplica el límite de tempo/i),
    ).toBeInTheDocument()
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
    expect(
      screen.getByText(/cómo se adapta tu próxima sesión/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/propuesta inicial sin ajuste por progreso/i),
    ).toBeInTheDocument()
  })
})
