export const NEUTRAL_REGISTRATION_MESSAGE = 'Si el correo ya está registrado, inicia sesión o recupera tu acceso.'
export const NEUTRAL_RECOVERY_MESSAGE = 'Si existe una cuenta asociada, recibirás un enlace de recuperación.'

export function translateAuthError(error) {
  const code = String(error?.code ?? '').toLowerCase()
  const message = String(error?.message ?? '').toLowerCase()

  if (code === 'auth_unavailable') return 'La autenticación no está disponible en este entorno.'
  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) return 'El correo o la contraseña no son correctos.'
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) return 'Confirma tu correo antes de iniciar sesión.'
  if (code === 'user_already_exists' || message.includes('already registered') || message.includes('already exists')) return NEUTRAL_REGISTRATION_MESSAGE
  if (code.includes('rate_limit') || message.includes('rate limit')) return 'Espera unos minutos antes de intentarlo nuevamente.'
  if (error instanceof TypeError || message.includes('failed to fetch') || message.includes('network')) return 'No pudimos conectar. Revisa tu conexión e inténtalo nuevamente.'
  return 'Ocurrió un problema al autenticarte. Inténtalo nuevamente.'
}

