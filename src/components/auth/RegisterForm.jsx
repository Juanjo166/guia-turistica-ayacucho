import { useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import { translateAuthError } from '../../utils/authErrors.js'
import { hasValidationErrors, normalizeFullName, validateRegistration } from '../../utils/authValidation.js'
import AuthField from './AuthField.jsx'

export default function RegisterForm({ onChangeMode, onSuccess }) {
  const { signUp, isConfigured } = useAuth()
  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirmation: '' })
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
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    if (hasValidationErrors(nextErrors)) return

    setSubmitting(true)
    setStatus('')
    try {
      const data = await signUp({ ...values, fullName: normalizeFullName(values.fullName) })
      if (data.session) onSuccess?.()
      else setStatus('Revisa tu correo y confirma tu cuenta para iniciar sesión.')
    } catch (error) {
      setStatus(translateAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate id="register-form">
      <div className="auth-form-heading">
        <p className="eyebrow">Únete a la comunidad</p>
        <h2 id="register-dialog-title">Crea tu cuenta</h2>
        <p>Guarda una identidad para tus próximas experiencias.</p>
      </div>
      {!isConfigured && <p className="auth-alert" role="alert">La autenticación no está disponible en este entorno.</p>}
      {status && <p className="auth-alert" role="status">{status}</p>}
      <AuthField id="register-name" label="Nombre completo" type="text" value={values.fullName} onChange={updateValue('fullName')} error={errors.fullName} autoComplete="name" disabled={submitting || !isConfigured} />
      <AuthField id="register-email" label="Correo electrónico" type="email" value={values.email} onChange={updateValue('email')} error={errors.email} autoComplete="email" inputMode="email" disabled={submitting || !isConfigured} />
      <AuthField id="register-password" label="Contraseña" type="password" value={values.password} onChange={updateValue('password')} error={errors.password} hint="Mínimo 8 caracteres, con letras y números." autoComplete="new-password" disabled={submitting || !isConfigured} />
      <AuthField id="register-confirmation" label="Confirmar contraseña" type="password" value={values.confirmation} onChange={updateValue('confirmation')} error={errors.confirmation} autoComplete="new-password" disabled={submitting || !isConfigured} />
      <button className="auth-submit" type="submit" disabled={submitting || !isConfigured} id="submit-register" aria-label="Crear cuenta">
        {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      <p className="auth-switch">¿Ya tienes cuenta? <button className="auth-link" type="button" onClick={() => onChangeMode('sign-in')} id="open-login-from-register" aria-label="Abrir inicio de sesión">Inicia sesión</button></p>
    </form>
  )
}
