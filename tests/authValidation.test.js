import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  normalizeFullName,
  validateEmail,
  validateFullName,
  validateNewPassword,
  validatePasswordConfirmation,
  validateRegistration,
} from '../src/utils/authValidation.js'
import { NEUTRAL_REGISTRATION_MESSAGE, NEUTRAL_RECOVERY_MESSAGE, translateAuthError } from '../src/utils/authErrors.js'

test('normaliza espacios del nombre sin alterar palabras', () => {
  assert.equal(normalizeFullName('  Ana   Quispe  '), 'Ana Quispe')
})

test('valida límites del nombre completo', () => {
  assert.ok(validateFullName('A'))
  assert.equal(validateFullName('Ana Quispe'), '')
  assert.ok(validateFullName('A'.repeat(81)))
})

test('valida formato básico del correo', () => {
  assert.ok(validateEmail('correo-invalido'))
  assert.equal(validateEmail('viajera@example.com'), '')
})

test('exige contraseña de ocho caracteres con letras y números', () => {
  assert.ok(validateNewPassword('corta1'))
  assert.ok(validateNewPassword('sololetras'))
  assert.equal(validateNewPassword('Ayacucho2026'), '')
})

test('valida confirmación exacta', () => {
  assert.ok(validatePasswordConfirmation('Ayacucho2026', 'Ayacucho2025'))
  assert.equal(validatePasswordConfirmation('Ayacucho2026', 'Ayacucho2026'), '')
})

test('registro válido no produce errores', () => {
  assert.deepEqual(validateRegistration({ fullName: 'Ana Quispe', email: 'ana@example.com', password: 'Ayacucho2026', confirmation: 'Ayacucho2026' }), {
    fullName: '', email: '', password: '', confirmation: '',
  })
})

test('errores sensibles se traducen a mensajes neutrales', () => {
  assert.equal(translateAuthError({ code: 'user_already_exists' }), NEUTRAL_REGISTRATION_MESSAGE)
  assert.match(NEUTRAL_RECOVERY_MESSAGE, /Si existe una cuenta/)
})


