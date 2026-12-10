import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReviewPage from '../components/ReviewPage'
import { SESION_CON_FUENTES, SESION_CON_LIMITE_TEMPO, SESION_SIN_FUENTES } from '../mocks/fixtures'

describe('ReviewPage', () => {
  it('shows session objetivo and exercises', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(screen.getByText(SESION_CON_FUENTES.objetivo)).toBeInTheDocument()
    expect(screen.getByText(SESION_CON_FUENTES.ejercicios[0].nombre)).toBeInTheDocument()
  })

  it('shows progreso_considerado hint when > 0', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(screen.getByText(/2 autoevaluaciones recientes/i)).toBeInTheDocument()
  })

  it('muestra el aviso destacado de límite cuando el backend lo aplicó', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_LIMITE_TEMPO}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    const banner = screen.getByRole('note', { name: 'Tempo ajustado por tu autoevaluación' })
    expect(banner).toHaveTextContent('Tempo ajustado por tu autoevaluación')
    expect(banner).toHaveTextContent('Ajustamos el tempo de 300 a un máximo de 80 BPM')
    expect(banner).toHaveTextContent('dificultad 4/5')
    expect(banner).toHaveTextContent(
      'El límite se aplica al tempo inicial, los ejercicios y los patrones.',
    )
    expect(banner).toHaveTextContent('Solicitaste 300 BPM')
  })

  it('diferencia el tempo de práctica del solicitado en el resumen', () => {
    const { container } = render(
      <ReviewPage
        sesion={SESION_CON_LIMITE_TEMPO}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(screen.getByText('Tempo de práctica')).toBeInTheDocument()
    expect(screen.getByText('Tempo solicitado')).toBeInTheDocument()
    expect(container.textContent).toContain('80 BPM')
    expect(container.textContent).toContain('300 BPM')
  })

  it('el aviso funciona cuando no se solicitó un tempo inicial', () => {
    const sesionSinTempoPedido = {
      ...SESION_CON_LIMITE_TEMPO,
      tempo_solicitado_bpm: null,
    }
    render(
      <ReviewPage
        sesion={sesionSinTempoPedido}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    const banner = screen.getByRole('note', { name: 'Tempo ajustado por tu autoevaluación' })
    expect(banner).toHaveTextContent('Ajustamos esta propuesta a un máximo de 80 BPM')
    expect(banner).toHaveTextContent('dificultad 4/5')
  })

  it('no muestra el aviso de límite cuando no se aplicó', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(
      screen.queryByRole('note', { name: 'Tempo ajustado por tu autoevaluación' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/Ajustamos esta propuesta/i)).not.toBeInTheDocument()
  })

  it('sin límite aplicado el resumen no muestra tempo solicitado diferenciado', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(
      screen.getByText('Tempo', { selector: '.review-page__meta-label' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Tempo solicitado')).not.toBeInTheDocument()
    expect(screen.queryByText('Tempo de práctica')).not.toBeInTheDocument()
  })

  it('no muestra el aviso de límite aunque el tempo sea bajo, si el flag no está', () => {
    const sesionSinLimite = { ...SESION_CON_FUENTES, tempo_inicial_bpm: 60 }
    render(
      <ReviewPage
        sesion={sesionSinLimite}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(screen.queryByText(/Ajustamos esta propuesta/i)).not.toBeInTheDocument()
  })

  it('shows abstention banner when fuentes is empty', () => {
    render(
      <ReviewPage
        sesion={SESION_SIN_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    const banner = screen.getByText(/no encontré información de respaldo para este objetivo/i)
    expect(banner).toBeInTheDocument()
  })

  it('renders numbered sources when present', () => {
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={vi.fn()}
        onEditarOtro={vi.fn()}
      />
    )
    expect(screen.getByText(/Capítulo 3/i)).toBeInTheDocument()
    expect(screen.getByText(/Capítulo 1/i)).toBeInTheDocument()
  })

  it('save button calls onMostrarConfirmacion', async () => {
    const user = userEvent.setup()
    const onMostrarConfirmacion = vi.fn()
    render(
      <ReviewPage
        sesion={SESION_CON_FUENTES}
        onMostrarConfirmacion={onMostrarConfirmacion}
        onEditarOtro={vi.fn()}
      />
    )
    await user.click(screen.getByRole('button', { name: /guardar sesión/i }))
    expect(onMostrarConfirmacion).toHaveBeenCalledOnce()
  })
})
