// @vitest-environment jsdom
import React, { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import AuthField from '../../src/components/auth/AuthField.jsx'
import ReviewForm from '../../src/components/reviews/ReviewForm.jsx'
import ChatComposer from '../../src/components/chat/ChatComposer.jsx'
import ChatStatus from '../../src/components/chat/ChatStatus.jsx'

describe('RQ-CAL-02 RQ-CAL-05 autenticación, reseñas y chat IA', () => {
  test('asocia ayuda y error al campo de autenticación', () => {
    render(<AuthField id="email" label="Correo" hint="Usa tu correo" error="Correo inválido" />)
    const input = screen.getByRole('textbox', { name: 'Correo' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Usa tu correo Correo inválido')
  })

  test('valida reseña y envía valores normalizados', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ReviewForm destinationId="millpu" submitting={false} onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: /publicar reseña/i }))
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('radio', { name: /5 de 5 estrellas/i }))
    await user.type(screen.getByRole('textbox', { name: /comentario/i }), '  Una visita excelente  ')
    await user.click(screen.getByRole('button', { name: /publicar reseña/i }))
    expect(onSubmit).toHaveBeenCalledWith({ rating: 5, comment: 'Una visita excelente' })
  })

  test('chat anuncia error, permite reintento y bloquea durante envío', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    const cancel = vi.fn()
    const { rerender } = render(<ChatStatus error={{ code: 'RATE_LIMITED', message: 'Espera.', retryable: true, retryAfterSeconds: 30 }} retryQuestion="Millpu" onRetry={retry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/30 segundos/i)
    await user.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(retry).toHaveBeenCalledOnce()
    rerender(<ChatComposer value="Pregunta" error="" sending cooldownSeconds={0} onChange={vi.fn()} onSubmit={vi.fn()} onCancel={cancel} inputRef={createRef()} />)
    expect(screen.getByRole('textbox')).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /cancelar/i }))
    expect(cancel).toHaveBeenCalledOnce()
  })
})
