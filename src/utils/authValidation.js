const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeFullName(value) {
  return value.trim().replace(/\s+/g, ' ')
}

export function validateEmail(value) {
  const email = value.trim()
  if (!email) return 'Ingresa tu correo electrónico.'
  if (!EMAIL_PATTERN.test(email)) return 'Ingresa un correo electrónico válido.'
  return ''
}

export function validateFullName(value) {
  const fullName = normalizeFullName(value)
  if (!fullName) return 'Ingresa tu nombre completo.'
  if (fullName.length < 2 || fullName.length > 80) return 'El nombre debe tener entre 2 y 80 caracteres.'
  return ''
}

export function validateCurrentPassword(value) {
  if (!value) return 'Ingresa tu contraseña.'
  return ''
}

export function validateNewPassword(value) {
  if (!value) return 'Ingresa una contraseña.'
  if (value.length < 8) return 'La contraseña debe tener al menos 8 caracteres.'
  if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(value) || !/\d/.test(value)) {
    return 'La contraseña debe incluir letras y números.'
  }
  return ''
}

export function validatePasswordConfirmation(password, confirmation) {
  if (!confirmation) return 'Confirma tu contraseña.'
  if (password !== confirmation) return 'Las contraseñas no coinciden.'
  return ''
}

export function validateLogin(values) {
  return {
    email: validateEmail(values.email),
    password: validateCurrentPassword(values.password),
  }
}

export function validateRegistration(values) {
  return {
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
    confirmation: validatePasswordConfirmation(values.password, values.confirmation),
  }
}

export function validatePasswordUpdate(values) {
  return {
    password: validateNewPassword(values.password),
    confirmation: validatePasswordConfirmation(values.password, values.confirmation),
  }
}

export function hasValidationErrors(errors) {
  return Object.values(errors).some(Boolean)
}

