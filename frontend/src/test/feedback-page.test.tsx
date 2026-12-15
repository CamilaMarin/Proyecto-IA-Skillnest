import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import FeedbackPage from '../pages/FeedbackPage'
import { SESION_GUARDADA } from '../mocks/fixtures'
import { server } from '../mocks/server'

function renderEn(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/sesiones/${id}/resultado`]}>
      <Routes>
        <Route path="/sesiones/:id/resultado" element={<FeedbackPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('FeedbackPage (registrar resultado de sesión guardada)', () => {
  it('muestra el contexto de la sesión original', async () => {
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('¿Cómo te fue?')).toBeInTheDocument()
    })
    expect(screen.getByText(SESION_GUARDADA.objetivo)).toBeInTheDocument()
  })

  it('envía el feedback al ID de la sesión original con los campos del contrato', async () => {
    let urlCapturada = ''
    let bodyCapturado: Record<string, unknown> = {}
    server.use(
      http.post('/api/v1/sessions/:session_id/feedback', async ({ request, params }) => {
        urlCapturada = String(params.session_id)
        bodyCapturado = (await request.json()) as Record<string, unknown>
        return HttpResponse.json(
          {
            id: 'nuevo-feedback',
            session_id: String(params.session_id),
            creado_en: '2026-12-02T13:00:00+00:00',
            completada: true,
            dificultad_percibida: 4,
            comentario: null,
          },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('¿Completaste la sesión?')).toBeInTheDocument()
    })

    await user.click(screen.getByLabelText('Sí', { selector: `input[value="si"]` }))
    await user.click(screen.getByLabelText('Dificultad 4'))
    await user.type(
      screen.getByLabelText(/comentario/i),
      'La coordinación costó más de lo esperado.',
    )
    await user.click(screen.getByRole('button', { name: /guardar mi resultado/i }))

    await waitFor(() => {
      expect(screen.getByText(/gracias por registrar/i)).toBeInTheDocument()
    })
    expect(urlCapturada).toBe(SESION_GUARDADA.id)
    expect(bodyCapturado).toEqual({
      completada: true,
      dificultad_percibida: 4,
      comentario: 'La coordinación costó más de lo esperado.',
    })
  })

  it('conserva la selección y el comentario cuando el envío falla', async () => {
    server.use(
      http.post('/api/v1/sessions/:session_id/feedback', () =>
        HttpResponse.json(
          { codigo: 'desconocido', mensaje: 'Error' },
          { status: 500 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderEn(SESION_GUARDADA.id)
    await waitFor(() => {
      expect(screen.getByText('¿Completaste la sesión?')).toBeInTheDocument()
    })

    const comentario = screen.getByLabelText(/comentario/i) as HTMLTextAreaElement
    await user.click(screen.getByLabelText('No', { selector: `input[value="no"]` }))
    await user.click(screen.getByLabelText('Dificultad 5'))
    await user.type(comentario, 'No pude terminar.')
    await user.click(screen.getByRole('button', { name: /guardar mi resultado/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
    // El estado local del formulario se conserva
    expect(comentario.value).toBe('No pude terminar.')
    expect((screen.getByLabelText('No', { selector: `input[value="no"]` }) as HTMLInputElement).checked).toBe(true)
    expect((screen.getByLabelText('Dificultad 5') as HTMLInputElement).checked).toBe(true)
  })

  it('muestra estado de sesión inexistente', async () => {
    server.use(
      http.get('/api/v1/sessions', () => HttpResponse.json({ sesiones: [] })),
    )
    renderEn('id-inexistente')
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })
})
