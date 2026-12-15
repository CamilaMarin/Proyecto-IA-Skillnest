import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SaveConfirm from '../components/SaveConfirm'
import { SESION_CON_FUENTES } from '../mocks/fixtures'

describe('SaveConfirm', () => {
  it('renders modal with session summary', () => {
    render(
      <SaveConfirm
        sesion={SESION_CON_FUENTES}
        saving={false}
        error={null}
        onConfirmar={vi.fn()}
        onCancelar={vi.fn()}
      />
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/guardar esta sesión/i)).toBeInTheDocument()
    expect(screen.getByText(SESION_CON_FUENTES.objetivo)).toBeInTheDocument()
  })

  it('calls onConfirmar when confirm button is clicked', async () => {
    const user = userEvent.setup()
    const onConfirmar = vi.fn()
    render(
      <SaveConfirm
        sesion={SESION_CON_FUENTES}
        saving={false}
        error={null}
        onConfirmar={onConfirmar}
        onCancelar={vi.fn()}
      />
    )
    await user.click(screen.getByRole('button', { name: /confirmar y guardar/i }))
    expect(onConfirmar).toHaveBeenCalledOnce()
  })

  it('calls onCancelar when back button is clicked', async () => {
    const user = userEvent.setup()
    const onCancelar = vi.fn()
    render(
      <SaveConfirm
        sesion={SESION_CON_FUENTES}
        saving={false}
        error={null}
        onConfirmar={vi.fn()}
        onCancelar={onCancelar}
      />
    )
    await user.click(screen.getByRole('button', { name: /volver a revisar/i }))
    expect(onCancelar).toHaveBeenCalledOnce()
  })

  it('calls onCancelar when Escape is pressed', async () => {
    const user = userEvent.setup()
    const onCancelar = vi.fn()
    render(
      <SaveConfirm
        sesion={SESION_CON_FUENTES}
        saving={false}
        error={null}
        onConfirmar={vi.fn()}
        onCancelar={onCancelar}
      />
    )
    await user.keyboard('{Escape}')
    expect(onCancelar).toHaveBeenCalledOnce()
  })

  it('disables both buttons while saving', () => {
    render(
      <SaveConfirm
        sesion={SESION_CON_FUENTES}
        saving={true}
        error={null}
        onConfirmar={vi.fn()}
        onCancelar={vi.fn()}
      />
    )
    expect(screen.getByRole('button', { name: /guardando/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /volver a revisar/i })).toBeDisabled()
  })
})
