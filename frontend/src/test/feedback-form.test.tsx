import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FeedbackForm from '../components/FeedbackForm'

describe('FeedbackForm (botones dentro del formulario)', () => {
  it('«Ahora no» cierra sin enviar el feedback aunque el formulario esté completo', async () => {
    const onSubmit = vi.fn()
    const onOmitir = vi.fn()
    const user = userEvent.setup()

    render(
      <FeedbackForm
        sesionObjetivo="coordinar bombo y caja"
        enviando={false}
        exito={false}
        error={null}
        onSubmit={onSubmit}
        onVerProgreso={() => {}}
        onOmitir={onOmitir}
      />,
    )

    await user.click(screen.getByLabelText('Sí', { selector: `input[value="si"]` }))
    await user.click(screen.getByLabelText('Dificultad 4'))
    await user.click(screen.getByRole('button', { name: 'Ahora no' }))

    expect(onOmitir).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(onSubmit).not.toHaveBeenCalled())
  })
})
