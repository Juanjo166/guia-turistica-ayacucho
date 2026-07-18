import { useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import { translateAuthError } from '../../utils/authErrors.js'
import { hasValidationErrors, validateLogin } from '../../utils/authValidation.js'
import AuthField from './AuthField.jsx'

export default function LoginForm({ onChangeMode, onSuccess }) {
  const { signIn, isConfigured } = useAuth()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateValue = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setServerError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (hasValidationErrors(nextErrors)) return

    setSubmitting(true)
    setServerError('')
    try {
      await signIn(values)
      onSuccess?.()
    } catch (error) {
      setServerError(translateAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate id="login-form">
      <div className="auth-form-heading">
        <p className="eyebrow">Bienvenido de vuelta</p>
        <h2 id="login-dialog-title">Inicia sesión</h2>
        <p>Continúa explorando Ayacucho con tu cuenta.</p>
      </div>
      {!isConfigured && <p className="auth-alert" role="alert">La autenticación no está disponible en este entorno.</p>}
      {serverError && <p className="auth-alert" role="alert">{serverError}</p>}
      <AuthField id="login-email" label="Correo electrónico" type="email" value={values.email} onChange={updateValue('email')} error={errors.email} autoComplete="email" inputMode="email" disabled={submitting || !isConfigured} />
      <AuthField id="login-password" label="Contraseña" type="password" value={values.password} onChange={updateValue('password')} error={errors.password} autoComplete="current-password" disabled={submitting || !isConfigured} />
      <button className="auth-link forgot-link" type="button" onClick={() => onChangeMode('forgot-password')} id="open-forgot-password" aria-label="Recuperar contraseña">¿Olvidaste tu contraseña?</button>
      <button className="auth-submit" type="submit" disabled={submitting || !isConfigured} id="submit-login" aria-label="Iniciar sesión">
        {submitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </button>
      <p className="auth-switch">¿Aún no tienes cuenta? <button className="auth-link" type="button" onClick={() => onChangeMode('sign-up')} id="open-register" aria-label="Abrir registro">Regístrate</button></p>
    </form>
  )
}
