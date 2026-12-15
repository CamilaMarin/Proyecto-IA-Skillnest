import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import SessionPracticePage from '../pages/SessionPracticePage'
import { SESION_GUARDADA } from '../mocks/fixtures'
import { server } from '../mocks/server'

function renderEn(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/sesiones/${id}/practicar`]}>
      <Routes>
        <Route path="/sesiones/:id/practicar" element={<SessionPracticePage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('SessionPracticePage (practicar de nuevo)', () => {
  it('muestra los ejercicios guardados, con patrón y sin patrón', async () => {
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('Pulso básico en hi-hat')).toBeInTheDocument()
    })
    expect(screen.getByText('Bombo en 1 y 3, caja en 2 y 4')).toBeInTheDocument()
    // Ejercicio con patrón: cuadrícula presente
    expect(screen.getAllByRole('img').length).toBeGreaterThan(0)
    // Ejercicio sin patrón: mensaje textual, sin secuenciador ficticio
    expect(screen.getByText(/no incluye patrón gráfico/i)).toBeInTheDocument()
  })

  it('muestra la meta de la sesión persistida', async () => {
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText(SESION_GUARDADA.objetivo)).toBeInTheDocument()
    })
    expect(screen.getAllByText('70 BPM').length).toBeGreaterThan(0)
  })

  it('no invoca generación ni guardado', async () => {
    let llamoGenerar = false
    let llamoGuardar = false
    server.use(
      http.post('/api/v1/sessions/generate', () => {
        llamoGenerar = true
        return HttpResponse.json({})
      }),
      http.post('/api/v1/sessions', () => {
        llamoGuardar = true
        return HttpResponse.json({})
      }),
    )
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('Pulso básico en hi-hat')).toBeInTheDocument()
    })
    expect(llamoGenerar).toBe(false)
    expect(llamoGuardar).toBe(false)
  })

  it('ofrece registrar resultado y volver al historial', async () => {
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('Pulso básico en hi-hat')).toBeInTheDocument()
    })
    expect(
      screen.getByRole('link', { name: /registrar resultado/i }),
    ).toHaveAttribute('href', `/sesiones/${SESION_GUARDADA.id}/resultado`)
    expect(
      screen.getByRole('link', { name: /volver a mis sesiones/i }),
    ).toHaveAttribute('href', '/sesiones')
  })

  it('muestra error cuando la sesión no está en el historial', async () => {
    server.use(
      http.get('/api/v1/sessions', () =>
        HttpResponse.json({ sesiones: [] }),
      ),
    )
    renderEn('id-inexistente')
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('oculta controles cuando el audio no está disponible', async () => {
    const original = (globalThis as { AudioContext?: unknown }).AudioContext
    ;(globalThis as { AudioContext?: unknown }).AudioContext = undefined
    try {
      renderEn(SESION_GUARDADA.id)
      await waitFor(() => {
        expect(screen.getByText('Pulso básico en hi-hat')).toBeInTheDocument()
      })
      // Los dos ejercicios con patrón muestran el aviso en lugar del reproductor
      const avisos = await screen.findAllByText(/audio no está disponible/i)
      expect(avisos.length).toBe(2)
      expect(screen.queryByRole('button', { name: /reproducir/i })).not.toBeInTheDocument()
    } finally {
      ;(globalThis as { AudioContext?: unknown }).AudioContext = original
    }
  })

  it('maneja error del listado', async () => {
    server.use(
      http.get('/api/v1/sessions', () =>
        HttpResponse.json({ codigo: 'desconocido', mensaje: 'Error' }, { status: 500 }),
      ),
    )
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
    expect(screen.getByRole('link', { name: /volver a mis sesiones/i })).toBeInTheDocument()
  })
})
