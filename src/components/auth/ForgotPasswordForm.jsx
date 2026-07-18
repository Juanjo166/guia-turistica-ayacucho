import { useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import { NEUTRAL_RECOVERY_MESSAGE, translateAuthError } from '../../utils/authErrors.js'
import { validateEmail } from '../../utils/authValidation.js'
import AuthField from './AuthField.jsx'

export default function ForgotPasswordForm({ onChangeMode }) {
  const { requestPasswordReset, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextError = validateEmail(email)
    setError(nextError)
    if (nextError) return

    setSubmitting(true)
    setStatus('')
    try {
      await requestPasswordReset(email, `${window.location.origin}/actualizar-contrasena`)
      setStatus(NEUTRAL_RECOVERY_MESSAGE)
    } catch (authError) {
      setStatus(translateAuthError(authError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate id="forgot-password-form">
      <div className="auth-form-heading">
        <p className="eyebrow">Recupera tu acceso</p>
        <h2 id="forgot-dialog-title">Restablece tu contraseña</h2>
        <p>Te enviaremos un enlace seguro si existe una cuenta asociada.</p>
      </div>
      {!isConfigured && <p className="auth-alert" role="alert">La autenticación no está disponible en este entorno.</p>}
      {status && <p className="auth-alert" role="status">{status}</p>}
      <AuthField id="recovery-email" label="Correo electrónico" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(''); setStatus('') }} error={error} autoComplete="email" inputMode="email" disabled={submitting || !isConfigured} />
      <button className="auth-submit" type="submit" disabled={submitting || !isConfigured} id="submit-recovery" aria-label="Enviar enlace de recuperación">
        {submitting ? 'Enviando enlace…' : 'Enviar enlace'}
      </button>
      <button className="auth-link auth-back" type="button" onClick={() => onChangeMode('sign-in')} id="back-to-login" aria-label="Volver al inicio de sesión">← Volver a iniciar sesión</button>
    </form>
  )
}
