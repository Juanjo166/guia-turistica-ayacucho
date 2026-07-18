import { useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import { translateAuthError } from '../../utils/authErrors.js'
import { hasValidationErrors, validatePasswordUpdate } from '../../utils/authValidation.js'
import AuthField from './AuthField.jsx'

export default function UpdatePasswordForm({ onSuccess }) {
  const { updatePassword, finishRecovery, isConfigured } = useAuth()
  const [values, setValues] = useState({ password: '', confirmation: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateValue = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setStatus('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validatePasswordUpdate(values)
    setErrors(nextErrors)
    if (hasValidationErrors(nextErrors)) return

    setSubmitting(true)
    try {
      await updatePassword(values.password)
      finishRecovery()
      setValues({ password: '', confirmation: '' })
      setStatus('Tu contraseña se actualizó correctamente.')
      onSuccess?.()
    } catch (error) {
      setStatus(translateAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate id="update-password-form">
      <div className="auth-form-heading">
        <p className="eyebrow">Enlace verificado</p>
        <h2 id="update-dialog-title">Crea una nueva contraseña</h2>
        <p>Elige una contraseña distinta y difícil de adivinar.</p>
      </div>
      {status && <p className="auth-alert" role="status">{status}</p>}
      <AuthField id="new-password" label="Nueva contraseña" type="password" value={values.password} onChange={updateValue('password')} error={errors.password} hint="Mínimo 8 caracteres, con letras y números." autoComplete="new-password" disabled={submitting || !isConfigured} />
      <AuthField id="new-password-confirmation" label="Confirmar nueva contraseña" type="password" value={values.confirmation} onChange={updateValue('confirmation')} error={errors.confirmation} autoComplete="new-password" disabled={submitting || !isConfigured} />
      <button className="auth-submit" type="submit" disabled={submitting || !isConfigured} id="submit-new-password" aria-label="Actualizar contraseña">
        {submitting ? 'Actualizando…' : 'Actualizar contraseña'}
      </button>
    </form>
  )
}
