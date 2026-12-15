import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import PracticePage from '../pages/PracticePage'
import HistoryPage from '../pages/HistoryPage'
import { SESION_CON_FUENTES, SESION_GUARDADA } from '../mocks/fixtures'
import { server } from '../mocks/server'

function renderApp() {
  return render(
    <MemoryRouter initialEntries={['/practica']}>
      <Routes>
        <Route path="/practica" element={<PracticePage />} />
        <Route path="/sesiones" element={<HistoryPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

async function generarYGuardar(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/¿qué quieres practicar\?/i), 'coordinar bombo y caja')
  await user.click(screen.getByRole('button', { name: /generar sesión/i }))
  await waitFor(() => {
    expect(screen.getByText('Tu sesión')).toBeInTheDocument()
  })
  await user.click(screen.getByRole('button', { name: /guardar sesión/i }))
  await user.click(screen.getByRole('button', { name: /confirmar y guardar/i }))
}

describe('Flujo guardar → Mis sesiones → modal de feedback', () => {
  it('redirige a Mis sesiones tras guardar y abre el modal ¿Cómo te fue?', async () => {
    const user = userEvent.setup()
    renderApp()
    await generarYGuardar(user)

    // Redirigido al historial
    await waitFor(() => {
      expect(screen.getByText('Mis sesiones')).toBeInTheDocument()
    })
    expect(screen.queryByText('Tu sesión')).not.toBeInTheDocument()

    // El modal de feedback se abre sobre el historial
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    })
    expect(screen.getByText('¿Cómo te fue?')).toBeInTheDocument()
    // El objetivo aparece en la tarjeta del historial y en el contexto del modal
    expect(screen.getAllByText(SESION_GUARDADA.objetivo).length).toBeGreaterThan(1)
  })

  it('envía el feedback desde el modal al ID de la sesión guardada', async () => {
    let feedbackUrl = ''
    server.use(
      http.post('/api/v1/sessions/:session_id/feedback', async ({ params }) => {
        feedbackUrl = String(params.session_id)
        return HttpResponse.json(
          {
            id: 'nuevo',
            session_id: String(params.session_id),
            creado_en: '2026-12-02T13:00:00+00:00',
            completada: true,
            dificultad_percibida: 3,
            comentario: null,
          },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    renderApp()
    await generarYGuardar(user)
    await waitFor(() => {
      expect(screen.getByText('¿Cómo te fue?')).toBeInTheDocument()
    })

    await user.click(screen.getByLabelText('Sí', { selector: `input[value="si"]` }))
    await user.click(screen.getByLabelText('Dificultad 3'))
    await user.click(screen.getByRole('button', { name: /guardar mi resultado/i }))

    await waitFor(() => {
      expect(screen.getByText(/gracias por registrar/i)).toBeInTheDocument()
    })
    expect(feedbackUrl).toBe(SESION_GUARDADA.id)

    await user.click(screen.getByRole('button', { name: /^listo$/i }))
    await waitFor(() => {
      expect(screen.queryByText('¿Cómo te fue?')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Mis sesiones')).toBeInTheDocument()
  })

  it('muestra «Ahora no» junto a «Guardar mi resultado» y cierra sin enviar', async () => {
    let envio = false
    server.use(
      http.post('/api/v1/sessions/:session_id/feedback', () => {
        envio = true
        return HttpResponse.json({}, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderApp()
    await generarYGuardar(user)
    await waitFor(() => {
      expect(screen.getByText('¿Cómo te fue?')).toBeInTheDocument()
    })

    // Ambos botones comparten la misma fila de acciones del formulario
    const acciones = screen
      .getByRole('button', { name: /guardar mi resultado/i })
      .closest('.feedback-form__actions')
    expect(acciones).not.toBeNull()
    expect(acciones).toContainElement(
      screen.getByRole('button', { name: /ahora no/i }),
    )

    await user.click(screen.getByRole('button', { name: /ahora no/i }))
    await waitFor(() => {
      expect(screen.queryByText('¿Cómo te fue?')).not.toBeInTheDocument()
    })
    expect(envio).toBe(false)
    expect(screen.getByText('Mis sesiones')).toBeInTheDocument()
  })

  it('centra el mensaje «Preparando tu sesión…» mientras genera', async () => {
    server.use(
      http.post('/api/v1/sessions/generate', async () => {
        await new Promise((r) => setTimeout(r, 100))
        return HttpResponse.json(SESION_CON_FUENTES)
      }),
    )
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText(/¿qué quieres practicar\?/i), 'coordinar bombo y caja')
    await user.click(screen.getByRole('button', { name: /generar sesión/i }))

    const spinner = await screen.findByRole('status', { name: /preparando tu sesión…/i })
    const acciones = spinner.closest('.practice-form__actions')
    expect(acciones?.className).toContain('practice-form__actions--cargando')

    await waitFor(() => {
      expect(screen.getByText('Tu sesión')).toBeInTheDocument()
    })
  })
})
