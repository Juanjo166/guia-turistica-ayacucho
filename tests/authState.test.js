import { test } from 'vitest'
import assert from 'node:assert/strict'
import { applyAuthEvent, getPrivateAccessState, initialAuthState } from '../src/context/authState.js'

const session = { user: { id: 'user-a', email: 'viajero@example.com' }, access_token: 'test-only-token' }

test('INITIAL_SESSION restaura sesión y usuario', () => {
  const state = applyAuthEvent(initialAuthState, 'INITIAL_SESSION', session)
  assert.equal(state.session, session)
  assert.equal(state.user.id, 'user-a')
  assert.equal(state.recoveryMode, false)
})

test('PASSWORD_RECOVERY activa el modo de actualización', () => {
  const state = applyAuthEvent(initialAuthState, 'PASSWORD_RECOVERY', session)
  assert.equal(state.recoveryMode, true)
})

test('USER_UPDATED termina el modo de recuperación', () => {
  const state = applyAuthEvent({ ...initialAuthState, recoveryMode: true }, 'USER_UPDATED', session)
  assert.equal(state.recoveryMode, false)
})

test('SIGNED_OUT limpia por completo la identidad', () => {
  const state = applyAuthEvent({ session, user: session.user, recoveryMode: true }, 'SIGNED_OUT', null)
  assert.deepEqual(state, initialAuthState)
})

test('la ruta privada espera, bloquea visitantes y autoriza usuarios', () => {
  assert.equal(getPrivateAccessState({ loading: true, user: null }), 'loading')
  assert.equal(getPrivateAccessState({ loading: false, user: null }), 'restricted')
  assert.equal(getPrivateAccessState({ loading: false, user: session.user }), 'authorized')
})

