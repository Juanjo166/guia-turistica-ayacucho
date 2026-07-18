const MESSAGES = Object.freeze({
  ACCOUNT_AUTH_REQUIRED: 'Tu sesión terminó. Inicia sesión nuevamente.',
  ACCOUNT_UNAVAILABLE: 'El perfil no está disponible en este momento.',
  ACCOUNT_NETWORK_ERROR: 'No pudimos conectar con Supabase. Revisa tu conexión e inténtalo de nuevo.',
  ACCOUNT_SESSION_EXPIRED: 'Tu sesión terminó. Inicia sesión nuevamente.',
  ACCOUNT_FORBIDDEN: 'No tienes permiso para realizar esta acción.',
  ACCOUNT_INVALID_NAME: 'Revisa el nombre completo antes de guardar.',
  ACCOUNT_INVALID_AVATAR: 'Revisa el archivo de avatar antes de guardar.',
  ACCOUNT_STORAGE_UNAVAILABLE: 'No pudimos guardar el avatar. Inténtalo de nuevo más tarde.',
  ACCOUNT_PROFILE_NOT_FOUND: 'No encontramos tu perfil. Vuelve a iniciar sesión.',
})

export function translateAccountError(error) {
  return MESSAGES[error?.code] ?? 'Ocurrió un error inesperado. Inténtalo nuevamente.'
}
