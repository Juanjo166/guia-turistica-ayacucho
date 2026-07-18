export const ACCOUNT_NAME_MIN_LENGTH = 2
export const ACCOUNT_NAME_MAX_LENGTH = 80
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_TYPES = Object.freeze({
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
})

export function normalizeFullName(value) {
  return String(value ?? '').trim().replace(/\s+/gu, ' ')
}

export function validateFullName(value) {
  const normalized = normalizeFullName(value)
  if (normalized.length < ACCOUNT_NAME_MIN_LENGTH || normalized.length > ACCOUNT_NAME_MAX_LENGTH) {
    return { valid: false, value: normalized, error: 'Escribe un nombre de 2 a 80 caracteres.' }
  }
  if (!/^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(normalized)) {
    return { valid: false, value: normalized, error: 'Usa solo letras, espacios, apóstrofos y guiones.' }
  }
  return { valid: true, value: normalized, error: '' }
}

export function validateAvatarFile(file) {
  if (!file) return { valid: true, extension: null, error: '' }
  if (!AVATAR_TYPES[file.type]) {
    return { valid: false, extension: null, error: 'Selecciona una imagen JPEG, PNG o WebP.' }
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, extension: null, error: 'La imagen está vacía.' }
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return { valid: false, extension: null, error: 'La imagen no debe superar 2 MiB.' }
  }
  return { valid: true, extension: AVATAR_TYPES[file.type], error: '' }
}
