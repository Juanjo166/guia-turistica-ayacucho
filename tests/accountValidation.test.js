import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  AVATAR_MAX_BYTES,
  normalizeFullName,
  validateAvatarFile,
  validateFullName,
} from '../src/utils/accountValidation.js'

test('normaliza espacios y admite nombres Unicode, apóstrofos y guiones', () => {
  assert.equal(normalizeFullName('  María   del Pilar  '), 'María del Pilar')
  assert.deepEqual(validateFullName(' Élise O’Connor-Ruiz ').value, 'Élise O’Connor-Ruiz')
  assert.equal(validateFullName('Élise O’Connor-Ruiz').valid, true)
})

test('rechaza nombres fuera de rango o con caracteres no permitidos', () => {
  assert.equal(validateFullName('A').valid, false)
  assert.equal(validateFullName('a'.repeat(81)).valid, false)
  assert.equal(validateFullName('Nombre <script>').valid, false)
})

test('acepta JPEG, PNG y WebP no vacíos hasta 2 MiB', () => {
  for (const [type, extension] of [['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]) {
    assert.deepEqual(validateAvatarFile({ type, size: AVATAR_MAX_BYTES }), { valid: true, extension, error: '' })
  }
})

test('rechaza avatar vacío, demasiado grande o con MIME ajeno', () => {
  assert.equal(validateAvatarFile({ type: 'image/png', size: 0 }).valid, false)
  assert.equal(validateAvatarFile({ type: 'image/png', size: AVATAR_MAX_BYTES + 1 }).valid, false)
  assert.equal(validateAvatarFile({ type: 'image/gif', size: 100 }).valid, false)
})

