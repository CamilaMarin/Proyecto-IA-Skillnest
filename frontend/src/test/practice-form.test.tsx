import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PracticeForm from '../components/PracticeForm'

describe('PracticeForm', () => {
  it('renders all required fields', () => {
    render(<PracticeForm onSubmit={vi.fn()} generando={false} error={null} />)
    expect(screen.getByLabelText(/qué quieres practicar/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/duración total/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/tempo inicial/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generar sesión/i })).toBeInTheDocument()
  })

  it('shows validation error when objetivo is empty', async () => {
    const user = userEvent.setup()
    render(<PracticeForm onSubmit={vi.fn()} generando={false} error={null} />)
    const textarea = screen.getByLabelText(/qué quieres practicar/i)
    await user.clear(textarea)
    await user.click(screen.getByRole('button', { name: /generar sesión/i }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })

  it('fills objetivo from example button click', async () => {
    const user = userEvent.setup()
    render(<PracticeForm onSubmit={vi.fn()} generando={false} error={null} />)
    await user.click(screen.getByRole('button', { name: 'Coordinar bombo y caja' }))
    expect(screen.getByLabelText(/qué quieres practicar/i)).toHaveValue('Coordinar bombo y caja')
  })

  it('calls onSubmit with correct data when form is valid', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PracticeForm onSubmit={onSubmit} generando={false} error={null} />)
    await user.clear(screen.getByLabelText(/qué quieres practicar/i))
    await user.type(screen.getByLabelText(/qué quieres practicar/i), 'Coordinar bombo y caja')
    await user.click(screen.getByRole('button', { name: /generar sesión/i }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
        objetivo: 'Coordinar bombo y caja',
        nivel: 'principiante',
      }))
    })
  })

  it('envía tempo_inicial_bpm null cuando el campo de tempo se borra', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<PracticeForm onSubmit={onSubmit} generando={false} error={null} />)

    // Escribir un objetivo válido
    await user.clear(screen.getByLabelText(/qué quieres practicar/i))
    await user.type(screen.getByLabelText(/qué quieres practicar/i), 'Mantener el pulso')

    // Borrar el campo de tempo
    const tempoInput = screen.getByLabelText(/tempo inicial/i)
    await user.clear(tempoInput)
    // Verificar que el campo muestra vacío
    expect(tempoInput).toHaveValue(null)

    await user.click(screen.getByRole('button', { name: /generar sesión/i }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
        objetivo: 'Mantener el pulso',
        tempo_inicial_bpm: null,
      }))
    })
  })

  it('disables form and shows spinner while generating', () => {
    render(<PracticeForm onSubmit={vi.fn()} generando={true} error={null} />)
    expect(screen.getByRole('status', { name: /preparando/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/qué quieres practicar/i)).toBeDisabled()
  })

  it('shows error banner when error prop is provided', () => {
    render(
      <PracticeForm
        onSubmit={vi.fn()}
        generando={false}
        error={{ codigo: 'generacion_fallida', mensaje: 'No fue posible generar la sesión.' }}
      />
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/no fue posible generar/i)).toBeInTheDocument()
  })
})
