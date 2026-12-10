import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import HistoryPage from '../pages/HistoryPage'
import { server } from '../mocks/server'
import { SESION_GUARDADA } from '../mocks/fixtures'

describe('HistoryPage', () => {
  it('shows loading spinner initially', () => {
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    expect(screen.getByRole('status', { name: /cargando sesiones/i })).toBeInTheDocument()
  })

  it('shows session cards after load', async () => {
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })
  })

  it('shows empty state when no sessions', async () => {
    server.use(
      http.get('/api/v1/sessions', () =>
        HttpResponse.json({ sesiones: [] })
      )
    )
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText(/no tienes sesiones guardadas/i)).toBeInTheDocument()
    })
  })

  it('shows error state on API failure', async () => {
    server.use(
      http.get('/api/v1/sessions', () =>
        HttpResponse.json({ codigo: 'desconocido', mensaje: 'Error' }, { status: 500 })
      )
    )
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('expands the selected session with all exercises and actions', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })

    const verBtn = screen.getByRole('button', { name: /ver sesión/i })
    await user.click(verBtn)

    // Detalle: todos los ejercicios de la sesión guardada (instrucciones del detalle)
    expect(
      screen.getByText(/toca el hi-hat en cada semicorchea/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/practica el patrón completo sin metrónomo/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/sin patrón/i)).toBeInTheDocument()
    // Detalle no incluye respuesta RAG ni fuentes
    expect(screen.queryByText(/notas del mentor/i)).not.toBeInTheDocument()

    // Acciones del detalle
    expect(screen.getByRole('link', { name: /practicar de nuevo/i })).toHaveAttribute(
      'href',
      `/sesiones/${SESION_GUARDADA.id}/practicar`,
    )
    expect(screen.getByRole('link', { name: /registrar resultado/i })).toHaveAttribute(
      'href',
      `/sesiones/${SESION_GUARDADA.id}/resultado`,
    )
  })

  it('collapses the detail when Ver sesión is pressed again', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /ver sesión/i }))
    expect(
      screen.getByText(/toca el hi-hat en cada semicorchea/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /ocultar sesión/i }))
    expect(
      screen.queryByText(/toca el hi-hat en cada semicorchea/i),
    ).not.toBeInTheDocument()
  })
})
