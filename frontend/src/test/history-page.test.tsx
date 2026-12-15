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

  it('auto-selects the most recent session and shows its detail panel', async () => {
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })

    // El panel de detalle muestra el objetivo como h2
    expect(
      screen.getAllByText('coordinar bombo y caja en compás de 4/4').length
    ).toBeGreaterThanOrEqual(1)

    // Acciones correctas con el ID de la sesión
    expect(screen.getByRole('link', { name: /practicar de nuevo/i })).toHaveAttribute(
      'href',
      `/sesiones/${SESION_GUARDADA.id}/practicar`,
    )
    expect(screen.getByRole('link', { name: /registrar resultado/i })).toHaveAttribute(
      'href',
      `/sesiones/${SESION_GUARDADA.id}/resultado`,
    )
  })

  it('shows all exercises in the detail panel', async () => {
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })

    // Instrucciones del detalle
    expect(screen.getByText(/toca el hi-hat en cada semicorchea/i)).toBeInTheDocument()
    expect(screen.getByText(/practica el patrón completo sin metrónomo/i)).toBeInTheDocument()
    expect(screen.getByText('Repaso libre')).toBeInTheDocument()

    // Sin RAG en el historial — solo la nota aclaratoria, no el panel completo
    expect(screen.queryByRole('heading', { name: /notas del mentor/i })).not.toBeInTheDocument()
  })

  it('switches detail panel when a different session row is clicked', async () => {
    // Dos sesiones: la más reciente se selecciona por defecto; al hacer clic en la otra cambia el detalle
    const sesion2 = {
      ...SESION_GUARDADA,
      id: 'otra-sesion-id',
      objetivo: 'objetivo diferente',
      creado_en: '2026-11-01T10:00:00+00:00',
      ejercicios: [
        {
          nombre: 'Ejercicio único',
          instrucciones: 'Instrucción de prueba',
          duracion_minutos: 3,
          tempo_bpm: 80,
          patron: null,
        },
      ],
      resultados: [],
    }
    server.use(
      http.get('/api/v1/sessions', () =>
        HttpResponse.json({ sesiones: [SESION_GUARDADA, sesion2] })
      )
    )

    const user = userEvent.setup()
    render(<MemoryRouter><HistoryPage /></MemoryRouter>)
    await waitFor(() => {
      expect(screen.getByText('coordinar bombo y caja en compás de 4/4')).toBeInTheDocument()
    })

    // Hacer clic en la segunda fila
    const fila2 = screen.getByRole('button', { name: /sesión: objetivo diferente/i })
    await user.click(fila2)

    // El panel muestra el objetivo de la segunda sesión
    expect(screen.getByRole('heading', { name: 'objetivo diferente' })).toBeInTheDocument()
    expect(screen.getByText('Instrucción de prueba')).toBeInTheDocument()
  })
})
